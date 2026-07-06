// ── Economy Routes ────────────────────────────────────────────────────────────
import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { run, get, all } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const FREEZE_TOKEN_COST = 100; // XP cost to buy a freeze token

// In-memory daily XP tracking to prevent API abuse
const dailyXpTracker = {}; 

// POST /api/economy/xp — award XP to the current user
router.post("/xp", requireAuth, (req, res) => {
  try {
    const { amount, reason } = req.body;
    let xpAmount = Math.max(0, parseInt(amount) || 0);

    // Limit individual request XP to prevent bulk cheating
    if (xpAmount > 100) {
      xpAmount = 100;
    }

    if (xpAmount === 0) return res.json({ ok: true, xpGained: 0 });

    // Enforce daily XP limit (max 500 XP per day from manual activity)
    const today = new Date().toISOString().slice(0, 10);
    const userId = req.user.id;

    if (!dailyXpTracker[userId] || dailyXpTracker[userId].date !== today) {
      dailyXpTracker[userId] = { date: today, total: 0 };
    }

    const currentDailyTotal = dailyXpTracker[userId].total;
    if (currentDailyTotal >= 500) {
      return res.status(400).json({ error: "Daily XP limit of 500 XP reached from manual activities." });
    }

    // Adjust XP amount if it would exceed the remaining daily limit
    if (currentDailyTotal + xpAmount > 500) {
      xpAmount = 500 - currentDailyTotal;
    }

    dailyXpTracker[userId].total += xpAmount;

    run("UPDATE users SET xp = xp + ? WHERE id = ?", [xpAmount, req.user.id]);

    // Recalculate level and league
    const user = get("SELECT xp FROM users WHERE id = ?", [req.user.id]);
    const xp = user.xp;
    let level = 1;
    while (100 * Math.pow(level, 1.4) <= xp) level++;
    level = Math.max(1, level - 1);

    let league = "bronze";
    if (xp >= 20000) league = "legend";
    else if (xp >= 7000) league = "diamond";
    else if (xp >= 2500) league = "gold";
    else if (xp >= 800) league = "silver";

    run("UPDATE users SET level = ?, league = ? WHERE id = ?", [level, league, req.user.id]);

    res.json({ ok: true, xpGained: xpAmount });
  } catch (err) {
    console.error("Award XP error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/economy/freeze-tokens — list freeze tokens for current user
router.get("/freeze-tokens", requireAuth, (req, res) => {
  try {
    const tokens = all("SELECT * FROM freeze_tokens WHERE user_id = ? ORDER BY created_at DESC", [req.user.id]);
    res.json({ tokens });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/economy/buy-freeze — buy a streak freeze token
router.post("/buy-freeze", requireAuth, (req, res) => {
  try {
    const user = get("SELECT xp FROM users WHERE id = ?", [req.user.id]);
    if (user.xp < FREEZE_TOKEN_COST) {
      return res.status(400).json({ error: `Not enough XP. Need ${FREEZE_TOKEN_COST} XP, have ${user.xp} XP.` });
    }

    // Deduct XP
    run("UPDATE users SET xp = xp - ? WHERE id = ?", [FREEZE_TOKEN_COST, req.user.id]);

    // Create token
    const id = uuidv4();
    const now = new Date().toISOString();
    run("INSERT INTO freeze_tokens (id, user_id, created_at) VALUES (?, ?, ?)", [id, req.user.id, now]);

    res.status(201).json({ ok: true, token: { id, used: 0, created_at: now }, xpSpent: FREEZE_TOKEN_COST });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/economy/use-freeze — use a streak freeze token
router.post("/use-freeze", requireAuth, (req, res) => {
  try {
    // Find an unused token
    const token = get("SELECT * FROM freeze_tokens WHERE user_id = ? AND used = 0 ORDER BY created_at ASC LIMIT 1", [req.user.id]);
    if (!token) {
      return res.status(400).json({ error: "No freeze tokens available" });
    }

    const now = new Date().toISOString();
    run("UPDATE freeze_tokens SET used = 1, used_at = ? WHERE id = ?", [now, token.id]);

    // Freeze the streak — don't break it even if they missed today
    run("UPDATE users SET last_submit_date = ? WHERE id = ?", [now.slice(0, 10), req.user.id]);

    res.json({ ok: true, tokenId: token.id, message: "Streak freeze applied" });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

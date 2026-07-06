// ── Proofs Routes ─────────────────────────────────────────────────────────────
import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { run, get, all } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, (req, res) => {
  try {
    const userId = req.query.userId || req.user.id;
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    let resolvedId = userId;
    const byUsername = get("SELECT id FROM users WHERE username = ?", [userId]);
    if (byUsername) resolvedId = byUsername.id;
    const proofs = all("SELECT * FROM proofs WHERE user_id = ? ORDER BY created_at DESC LIMIT ?", [resolvedId, limit]);
    res.json({ proofs });
  } catch (err) { console.error("Get proofs error:", err); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", requireAuth, (req, res) => {
  try {
    const userId = req.user.id;
    const { imageUrl, link, note, gesture, roomId } = req.body;
    const id = uuidv4();
    const now = new Date().toISOString();
    const dateKey = now.slice(0, 10);

    const user = get("SELECT * FROM users WHERE id = ?", [userId]);
    let newStreak = user.streak || 0;

    if (user.last_submit_date) {
      const daysSince = Math.round((new Date(dateKey) - new Date(user.last_submit_date)) / 86400000);
      if (daysSince === 1) newStreak += 1;
      else if (daysSince === 0) { /* same day */ }
      else newStreak = 1;
    } else {
      newStreak = 1;
    }

    const baseXP = 30;
    const streakBonus = Math.min(newStreak * 2, 50);
    const proofBonus = imageUrl ? 20 : 0;
    const xpEarned = baseXP + streakBonus + proofBonus;

    run(`INSERT INTO proofs (id, user_id, room_id, date_key, image_url, link, note, gesture, streak, xp_earned, user_name, user_photo, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, userId, roomId || null, dateKey, imageUrl || null, link || null, note || "", gesture || null, newStreak, xpEarned, user.display_name, user.photo_url, now]);

    const newXP = (user.xp || 0) + xpEarned;
    let newLevel = 1;
    while (100 * Math.pow(newLevel, 1.4) <= newXP) newLevel++;
    newLevel = Math.max(1, newLevel - 1);
    let league = "bronze";
    if (newXP >= 20000) league = "legend";
    else if (newXP >= 7000) league = "diamond";
    else if (newXP >= 2500) league = "gold";
    else if (newXP >= 800) league = "silver";
    const bestStreak = Math.max(user.best_streak || 0, newStreak);

    run(`UPDATE users SET xp = ?, level = ?, league = ?, streak = ?, best_streak = ?, last_submit_date = ?, proofs_count = proofs_count + 1, missed_days = 0, warned = 0, kick_status = 'ok' WHERE id = ?`,
      [newXP, newLevel, league, newStreak, bestStreak, dateKey, userId]);

    const proof = get("SELECT * FROM proofs WHERE id = ?", [id]);
    const updatedUser = get("SELECT * FROM users WHERE id = ?", [userId]);

    res.status(201).json({ proof, stats: { xp: updatedUser.xp, level: updatedUser.level, streak: updatedUser.streak, xpEarned } });
  } catch (err) { console.error("Submit proof error:", err); res.status(500).json({ error: "Internal server error" }); }
});

export default router;

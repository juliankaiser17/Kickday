// ── Referrals Routes ──────────────────────────────────────────────────────────
import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { run, get } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const REFERRAL_XP_BONUS = 50;
const MILESTONE_BONUSES = { 3: 100, 5: 200, 10: 500 };

// GET /api/referrals/code/:code — look up inviter by referral code
router.get("/code/:code", (req, res) => {
  try {
    const code = req.params.code;
    const inviter = get("SELECT * FROM users WHERE invite_code = ?", [code]);
    if (!inviter) return res.status(404).json({ error: "Invalid referral code" });

    const { password_hash, ...safe } = inviter;
    res.json({ inviter: safe });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/referrals/process — process a referral for XP bonus
router.post("/process", requireAuth, (req, res) => {
  try {
    const { inviterId, inviteeId } = req.body;
    if (!inviterId || !inviteeId) return res.status(400).json({ error: "inviterId and inviteeId are required" });

    // Check if referral already processed
    const existing = get("SELECT id FROM referrals WHERE inviter_id = ? AND invitee_id = ?", [inviterId, inviteeId]);
    if (existing) return res.json({ ok: true, xpBonus: 0, milestoneBonus: 0, message: "Already processed" });

    // Award XP to inviter
    run("UPDATE users SET xp = xp + ?, invites_count = invites_count + 1 WHERE id = ?", [REFERRAL_XP_BONUS, inviterId]);

    // Check for milestone bonuses
    const inviter = get("SELECT invites_count FROM users WHERE id = ?", [inviterId]);
    let milestoneBonus = 0;
    if (inviter && MILESTONE_BONUSES[inviter.invites_count]) {
      milestoneBonus = MILESTONE_BONUSES[inviter.invites_count];
      run("UPDATE users SET xp = xp + ? WHERE id = ?", [milestoneBonus, inviterId]);
    }

    // Record the referral
    const id = uuidv4();
    run(`
      INSERT INTO referrals (id, inviter_id, invitee_id, xp_bonus, milestone_bonus, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [id, inviterId, inviteeId, REFERRAL_XP_BONUS, milestoneBonus, new Date().toISOString()]);

    res.json({ ok: true, xpBonus: REFERRAL_XP_BONUS, milestoneBonus });
  } catch (err) {
    console.error("Process referral error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

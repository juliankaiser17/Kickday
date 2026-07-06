// ── Leaderboard Routes ────────────────────────────────────────────────────────
import { Router } from "express";
import { all } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// GET /api/leaderboard — global XP leaderboard
router.get("/", requireAuth, (req, res) => {
  try {
    const users = all(`
      SELECT * FROM users WHERE is_banned = 0 ORDER BY xp DESC LIMIT 100
    `);

    const leaderboard = users.map(u => {
      const { password_hash, ...safe } = u;
      return safe;
    });

    res.json({ leaderboard });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

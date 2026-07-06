// ── Challenges Routes ─────────────────────────────────────────────────────────
import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { run, get, all } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// GET /api/challenges — get challenges for current user
router.get("/", requireAuth, (req, res) => {
  try {
    const userId = req.user.id;
    const challenges = all(`
      SELECT c.*, 
        fu.username as from_username, fu.display_name as from_display_name, fu.photo_url as from_photo,
        tu.username as to_username, tu.display_name as to_display_name, tu.photo_url as to_photo
      FROM challenges c
      LEFT JOIN users fu ON fu.id = c.from_uid
      LEFT JOIN users tu ON tu.id = c.to_uid
      WHERE c.from_uid = ? OR c.to_uid = ?
      ORDER BY c.created_at DESC
    `, [userId, userId]);

    res.json({ challenges });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/challenges — send a challenge
router.post("/", requireAuth, (req, res) => {
  try {
    const { challengedId, durationDays, stakes, message } = req.body;
    if (!challengedId) return res.status(400).json({ error: "challengedId is required" });

    const target = get("SELECT id FROM users WHERE id = ? OR username = ?", [challengedId, challengedId]);
    if (!target) return res.status(404).json({ error: "User not found" });

    const id = uuidv4();
    const now = new Date().toISOString();

    run(`
      INSERT INTO challenges (id, from_uid, to_uid, duration_days, stakes, message, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)
    `, [id, req.user.id, target.id, durationDays || 7, stakes || "", message || "", now]);

    // Create notification for the challenged user
    const notifId = uuidv4();
    run(`
      INSERT INTO notifications (id, user_id, type, data, created_at)
      VALUES (?, ?, 'challenge', ?, ?)
    `, [notifId, target.id, JSON.stringify({
      challengeId: id,
      fromUser: req.user.display_name || req.user.username,
      message: message || "",
    }), now]);

    const challenge = get("SELECT * FROM challenges WHERE id = ?", [id]);
    res.status(201).json({ challenge });
  } catch (err) {
    console.error("Create challenge error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/challenges/:id/accept — accept a challenge
router.post("/:id/accept", requireAuth, (req, res) => {
  try {
    const challenge = get("SELECT * FROM challenges WHERE id = ?", [req.params.id]);
    if (!challenge) return res.status(404).json({ error: "Challenge not found" });
    if (challenge.to_uid !== req.user.id) return res.status(403).json({ error: "Not your challenge" });

    run("UPDATE challenges SET status = 'accepted' WHERE id = ?", [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/challenges/:id/decline — decline a challenge
router.post("/:id/decline", requireAuth, (req, res) => {
  try {
    const challenge = get("SELECT * FROM challenges WHERE id = ?", [req.params.id]);
    if (!challenge) return res.status(404).json({ error: "Challenge not found" });
    if (challenge.to_uid !== req.user.id) return res.status(403).json({ error: "Not your challenge" });

    run("UPDATE challenges SET status = 'declined' WHERE id = ?", [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

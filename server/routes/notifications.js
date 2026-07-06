// ── Notifications Routes ──────────────────────────────────────────────────────
import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { run, all } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// GET /api/notifications — get current user's notifications
router.get("/", requireAuth, (req, res) => {
  try {
    const notifications = all(`
      SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 100
    `, [req.user.id]);
    res.json({ notifications });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/notifications — create a notification
router.post("/", requireAuth, (req, res) => {
  try {
    const { userId, type, data } = req.body;
    const targetId = userId || req.user.id;

    // Authorization check: Only allow users to create notifications for themselves,
    // or admins to create notifications for any user.
    if (targetId !== req.user.id && !req.user.is_admin) {
      return res.status(403).json({ error: "Access denied. Cannot create notifications for other users." });
    }

    const id = uuidv4();
    const now = new Date().toISOString();

    run(`
      INSERT INTO notifications (id, user_id, type, data, created_at)
      VALUES (?, ?, ?, ?, ?)
    `, [id, targetId, type || "default", JSON.stringify(data || {}), now]);

    res.status(201).json({ ok: true, id });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/notifications/read — mark notifications as read
router.post("/read", requireAuth, (req, res) => {
  try {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: "ids array is required" });
    }

    const placeholders = ids.map(() => "?").join(",");
    run(`
      UPDATE notifications SET read = 1 WHERE id IN (${placeholders}) AND user_id = ?
    `, [...ids, req.user.id]);

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

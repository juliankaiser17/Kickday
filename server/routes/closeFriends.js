// ── Close Friends Routes ──────────────────────────────────────────────────────
import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { run, get, all } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// GET /api/close-friends — list close friends
router.get("/", requireAuth, (req, res) => {
  try {
    const friends = all(`
      SELECT cf.friend_id, u.username, u.display_name, u.photo_url, u.xp, u.streak, u.level, cf.created_at
      FROM close_friends cf
      JOIN users u ON u.id = cf.friend_id
      WHERE cf.user_id = ?
    `, [req.user.id]);

    res.json({ friends });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/close-friends/requests — get sent and received requests
router.get("/requests", requireAuth, (req, res) => {
  try {
    const sent = all(`
      SELECT cfr.*, u.username, u.display_name, u.photo_url
      FROM close_friend_requests cfr
      JOIN users u ON u.id = cfr.to_id
      WHERE cfr.from_id = ? AND cfr.status = 'pending'
    `, [req.user.id]);

    const received = all(`
      SELECT cfr.*, u.username, u.display_name, u.photo_url
      FROM close_friend_requests cfr
      JOIN users u ON u.id = cfr.from_id
      WHERE cfr.to_id = ? AND cfr.status = 'pending'
    `, [req.user.id]);

    res.json({ sent, received });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/close-friends/request — send a close friend request
router.post("/request", requireAuth, (req, res) => {
  try {
    const { targetId } = req.body;
    if (!targetId) return res.status(400).json({ error: "targetId is required" });

    const target = get("SELECT id FROM users WHERE id = ? OR username = ?", [targetId, targetId]);
    if (!target) return res.status(404).json({ error: "User not found" });
    if (target.id === req.user.id) return res.status(400).json({ error: "Cannot send request to yourself" });

    // Check if already friends
    const existing = get("SELECT id FROM close_friends WHERE user_id = ? AND friend_id = ?", [req.user.id, target.id]);
    if (existing) return res.json({ ok: true, message: "Already friends" });

    // Check for existing pending request
    const pendingReq = get("SELECT id FROM close_friend_requests WHERE from_id = ? AND to_id = ? AND status = 'pending'", [req.user.id, target.id]);
    if (pendingReq) return res.json({ ok: true, message: "Request already sent" });

    const id = uuidv4();
    const now = new Date().toISOString();
    run("INSERT INTO close_friend_requests (id, from_id, to_id, status, created_at) VALUES (?, ?, ?, 'pending', ?)", [req.user.id, target.id, now]);

    res.status(201).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/close-friends/respond — accept or decline a request
router.post("/respond", requireAuth, (req, res) => {
  try {
    const { requestId, accept } = req.body;
    if (!requestId) return res.status(400).json({ error: "requestId is required" });

    const request = get("SELECT * FROM close_friend_requests WHERE id = ? AND to_id = ?", [requestId, req.user.id]);
    if (!request) return res.status(404).json({ error: "Request not found" });

    if (accept) {
      const now = new Date().toISOString();
      // Add bidirectional friendship
      run("INSERT OR IGNORE INTO close_friends (user_id, friend_id, created_at) VALUES (?, ?, ?)", [request.from_id, request.to_id, now]);
      run("INSERT OR IGNORE INTO close_friends (user_id, friend_id, created_at) VALUES (?, ?, ?)", [request.to_id, request.from_id, now]);
      run("UPDATE close_friend_requests SET status = 'accepted' WHERE id = ?", [requestId]);
    } else {
      run("UPDATE close_friend_requests SET status = 'declined' WHERE id = ?", [requestId]);
    }

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/close-friends/:friendId — remove a close friend
router.delete("/:friendId", requireAuth, (req, res) => {
  try {
    const friendId = req.params.friendId;
    const target = get("SELECT id FROM users WHERE id = ? OR username = ?", [friendId, friendId]);
    if (!target) return res.status(404).json({ error: "User not found" });

    // Remove bidirectional friendship
    run("DELETE FROM close_friends WHERE user_id = ? AND friend_id = ?", [req.user.id, target.id]);
    run("DELETE FROM close_friends WHERE user_id = ? AND friend_id = ?", [target.id, req.user.id]);

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

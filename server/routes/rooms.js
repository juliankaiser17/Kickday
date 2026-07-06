// ── Room Routes ───────────────────────────────────────────────────────────────
import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { run, get, all } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

function safeParseJSON(str, fallback) {
  try { return JSON.parse(str); } catch { return fallback; }
}

router.get("/", requireAuth, (req, res) => {
  try {
    const rooms = all("SELECT * FROM rooms ORDER BY created_at DESC");
    const result = rooms.map(room => {
      const members = all(`SELECT rm.user_id, rm.joined_at, u.username, u.display_name, u.photo_url, u.xp, u.streak, u.level FROM room_members rm JOIN users u ON u.id = rm.user_id WHERE rm.room_id = ?`, [room.id]);
      return { ...room, tags: safeParseJSON(room.tags, []), member_count: members.length, membersList: members.map(m => (m.username || "?").slice(0, 2).toUpperCase()) };
    });
    res.json({ rooms: result });
  } catch (err) { console.error("Get rooms error:", err); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", requireAuth, (req, res) => {
  try {
    const { name, icon, goal, niche, ageRange, tags, maxMembers, elite, days } = req.body;
    const id = uuidv4();
    const now = new Date().toISOString();
    run(`INSERT INTO rooms (id, name, icon, goal, niche, age_range, tags, max_members, elite, days, creator_uid, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name || "New Room", icon || "bolt", goal || "", niche || "general", ageRange || null, JSON.stringify(tags || []), maxMembers || 8, elite ? 1 : 0, days || 30, req.user.id, now]);
    run("INSERT INTO room_members (room_id, user_id, joined_at) VALUES (?, ?, ?)", [id, req.user.id, now]);
    run("UPDATE rooms SET member_count = 1 WHERE id = ?", [id]);
    const room = get("SELECT * FROM rooms WHERE id = ?", [id]);
    room.tags = safeParseJSON(room.tags, []);
    res.status(201).json({ room });
  } catch (err) { console.error("Create room error:", err); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/:id/join", requireAuth, (req, res) => {
  try {
    const room = get("SELECT * FROM rooms WHERE id = ?", [req.params.id]);
    if (!room) return res.status(404).json({ error: "Room not found" });
    const existing = get("SELECT id FROM room_members WHERE room_id = ? AND user_id = ?", [req.params.id, req.user.id]);
    if (existing) return res.json({ ok: true });
    const cnt = get("SELECT COUNT(*) as cnt FROM room_members WHERE room_id = ?", [req.params.id]);
    if (cnt && cnt.cnt >= room.max_members) return res.status(400).json({ error: "Room is full" });
    const now = new Date().toISOString();
    run("INSERT INTO room_members (room_id, user_id, joined_at) VALUES (?, ?, ?)", [req.params.id, req.user.id, now]);
    run("UPDATE rooms SET member_count = member_count + 1 WHERE id = ?", [req.params.id]);
    run("UPDATE users SET room_joined_at = ?, joined_rooms = joined_rooms + 1 WHERE id = ?", [now, req.user.id]);
    res.json({ ok: true });
  } catch (err) { console.error("Join room error:", err); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/:id/leave", requireAuth, (req, res) => {
  try {
    const member = get("SELECT id FROM room_members WHERE room_id = ? AND user_id = ?", [req.params.id, req.user.id]);
    if (!member) return res.json({ ok: true });
    run("DELETE FROM room_members WHERE room_id = ? AND user_id = ?", [req.params.id, req.user.id]);
    run("UPDATE rooms SET member_count = MAX(0, member_count - 1) WHERE id = ?", [req.params.id]);
    run("UPDATE users SET room_joined_at = NULL WHERE id = ?", [req.user.id]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: "Internal server error" }); }
});

router.post("/:id/kick", requireAuth, (req, res) => {
  try {
    const { targetId, reason } = req.body;
    if (!targetId) return res.status(400).json({ error: "targetId is required" });
    const room = get("SELECT creator_uid FROM rooms WHERE id = ?", [req.params.id]);
    if (!room) return res.status(404).json({ error: "Room not found" });
    if (room.creator_uid !== req.user.id && !req.user.is_admin) return res.status(403).json({ error: "Not authorized" });
    const target = get("SELECT id FROM users WHERE id = ? OR username = ?", [targetId, targetId]);
    if (!target) return res.status(404).json({ error: "User not found" });
    run("DELETE FROM room_members WHERE room_id = ? AND user_id = ?", [req.params.id, target.id]);
    run("UPDATE rooms SET member_count = MAX(0, member_count - 1) WHERE id = ?", [req.params.id]);
    run("UPDATE users SET kicked_from_room = 1, kick_status = 'kicked', room_joined_at = NULL WHERE id = ?", [target.id]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: "Internal server error" }); }
});

export default router;

// ── Users Routes ──────────────────────────────────────────────────────────────
import { Router } from "express";
import { run, get, all } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { sanitizeText, safeInt, isAllowedColumn } from "../utils/validate.js";

const router = Router();

function sanitizeUser(u) {
  if (!u) return null;
  const { password_hash, ...safe } = u;
  return safe;
}

router.get("/", requireAuth, (req, res) => {
  try {
    const users = all("SELECT * FROM users ORDER BY xp DESC LIMIT 500");
    res.json({ users: users.map(sanitizeUser) });
  } catch (err) { res.status(500).json({ error: "Internal server error" }); }
});

router.get("/check/:username", (req, res) => {
  try {
    const existing = get("SELECT id FROM users WHERE username = ?", [req.params.username]);
    res.json({ taken: !!existing });
  } catch (err) { res.status(500).json({ error: "Internal server error" }); }
});

router.get("/:uid", requireAuth, (req, res) => {
  try {
    const user = get("SELECT * FROM users WHERE id = ? OR username = ?", [req.params.uid, req.params.uid]);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ user: sanitizeUser(user) });
  } catch (err) { res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/me", requireAuth, (req, res) => {
  try {
    const userId = req.user.id;
    const allowed = [
      "display_name", "photo_url", "banner_url", "bio", "pronouns", "timezone",
      "social_links", "xp", "level", "streak", "best_streak", "missed_days",
      "warned", "kick_status", "kicked_from_room", "proofs_count", "completed_rooms",
      "joined_rooms", "join_timestamp", "consistency_score", "near_miss_count",
      "league", "grace_active", "grace_start_date", "grace_days_total", "total_grace_used",
      "last_submit_date", "vulture_claimed", "onboarding_complete", "onboarding_questions_complete",
      "niche", "age_range", "room_joined_at", "onboard_bonus_awarded", "safety_accepted",
      "burned_at", "premium",
    ];

    const stringFields = ["display_name", "bio", "pronouns", "timezone", "niche", "age_range", "kick_status"];
    const urlFields = ["photo_url", "banner_url"];
    const intFields = [
      "xp", "level", "streak", "best_streak", "missed_days", "proofs_count", "completed_rooms",
      "joined_rooms", "consistency_score", "near_miss_count", "grace_days_total", "total_grace_used"
    ];
    const boolFields = [
      "warned", "kicked_from_room", "grace_active", "onboarding_complete", 
      "onboarding_questions_complete", "onboard_bonus_awarded", "premium"
    ];
    const dateFields = [
      "join_timestamp", "grace_start_date", "last_submit_date", "vulture_claimed",
      "safety_accepted", "room_joined_at", "burned_at"
    ];

    for (const [key, val] of Object.entries(req.body)) {
      if (!isAllowedColumn(key, allowed)) {
        continue;
      }

      let value = val;

      if (stringFields.includes(key)) {
        value = sanitizeText(val, 1000);
      } else if (urlFields.includes(key)) {
        if (val !== null && typeof val === "string") {
          // Basic check that it looks like a relative/absolute image path
          if (val.startsWith("/uploads/") || val.startsWith("http://") || val.startsWith("https://") || val === "") {
            value = val.slice(0, 2048);
          } else {
            return res.status(400).json({ error: `Invalid URL format for field: ${key}` });
          }
        } else {
          value = null;
        }
      } else if (intFields.includes(key)) {
        const parsed = safeInt(val, 0, 2000000000);
        if (parsed === null) {
          return res.status(400).json({ error: `Invalid integer value for field: ${key}` });
        }
        value = parsed;
      } else if (boolFields.includes(key)) {
        // Convert to 0 or 1 for SQLite storage
        value = (val === true || val === 1 || val === "1") ? 1 : 0;
      } else if (dateFields.includes(key)) {
        if (val !== null) {
          const valStr = String(val).trim();
          // Check that it's a valid date ISO/String
          if (isNaN(Date.parse(valStr)) && valStr !== "") {
            return res.status(400).json({ error: `Invalid date format for field: ${key}` });
          }
          value = valStr.slice(0, 100);
        } else {
          value = null;
        }
      } else if (key === "social_links") {
        if (typeof val === "object" && val !== null) {
          value = JSON.stringify(val);
        } else if (typeof val === "string") {
          try {
            JSON.parse(val);
            value = val;
          } catch {
            return res.status(400).json({ error: "Invalid JSON format for social_links" });
          }
        } else {
          value = "{}";
        }
      } else if (key === "league") {
        const allowedLeagues = ["bronze", "silver", "gold", "platinum", "diamond", "legend"];
        if (typeof val === "string" && allowedLeagues.includes(val)) {
          value = val;
        } else {
          value = "bronze";
        }
      }

      run(`UPDATE users SET ${key} = ? WHERE id = ?`, [value, userId]);
    }

    if (req.body.xp !== undefined) {
      const xp = safeInt(req.body.xp, 0, 2000000000);
      if (xp !== null) {
        let level = 1;
        while (100 * Math.pow(level, 1.4) <= xp) level++;
        level = Math.max(1, level - 1);
        let league = "bronze";
        if (xp >= 20000) league = "legend";
        else if (xp >= 7000) league = "diamond";
        else if (xp >= 2500) league = "gold";
        else if (xp >= 800) league = "silver";
        run("UPDATE users SET level = ?, league = ? WHERE id = ?", [level, league, userId]);
      }
    }

    if (req.body.streak !== undefined) {
      const streak = safeInt(req.body.streak, 0, 100000);
      if (streak !== null) {
        const current = get("SELECT best_streak FROM users WHERE id = ?", [userId]);
        if (current && streak > (current.best_streak || 0)) {
          run("UPDATE users SET best_streak = ? WHERE id = ?", [streak, userId]);
        }
      }
    }

    const updated = get("SELECT * FROM users WHERE id = ?", [userId]);
    res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    console.error("Update user error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/follow/:targetId", requireAuth, (req, res) => {
  try {
    const target = get("SELECT id FROM users WHERE id = ? OR username = ?", [req.params.targetId, req.params.targetId]);
    if (!target) return res.status(404).json({ error: "User not found" });
    if (req.user.id === target.id) return res.status(400).json({ error: "Cannot follow yourself" });
    const existing = get("SELECT id FROM follows WHERE follower_id = ? AND following_id = ?", [req.user.id, target.id]);
    if (existing) return res.json({ ok: true });
    run("INSERT INTO follows (follower_id, following_id, created_at) VALUES (?, ?, ?)", [req.user.id, target.id, new Date().toISOString()]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/follow/:targetId", requireAuth, (req, res) => {
  try {
    const target = get("SELECT id FROM users WHERE id = ? OR username = ?", [req.params.targetId, req.params.targetId]);
    if (!target) return res.status(404).json({ error: "User not found" });
    run("DELETE FROM follows WHERE follower_id = ? AND following_id = ?", [req.user.id, target.id]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: "Internal server error" }); }
});

router.post("/:targetId/ban", requireAuth, (req, res) => {
  try {
    if (!req.user.is_admin) return res.status(403).json({ error: "Admin access required" });
    run("UPDATE users SET is_banned = 1, suspend_reason = ? WHERE id = ?", [req.body.reason || "Banned", req.params.targetId]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: "Internal server error" }); }
});

router.post("/:targetId/unban", requireAuth, (req, res) => {
  try {
    if (!req.user.is_admin) return res.status(403).json({ error: "Admin access required" });
    run("UPDATE users SET is_banned = 0, suspend_reason = NULL WHERE id = ?", [req.params.targetId]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: "Internal server error" }); }
});

router.post("/:targetId/suspend", requireAuth, (req, res) => {
  try {
    if (!req.user.is_admin) return res.status(403).json({ error: "Admin access required" });
    const { hours, reason } = req.body;
    const suspensionEnd = new Date(Date.now() + (hours || 24) * 3600000).toISOString();
    run("UPDATE users SET is_suspended = 1, suspension_end = ?, suspend_reason = ? WHERE id = ?", [suspensionEnd, reason || "Suspended", req.params.targetId]);
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ error: "Internal server error" }); }
});

export default router;

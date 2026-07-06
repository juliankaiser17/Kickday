// ── Auth Routes ───────────────────────────────────────────────────────────────
import { Router } from "express";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { run, get } from "../db.js";
import { signToken } from "../middleware/auth.js";
import { isValidEmail, isValidUsername, sanitizeText } from "../utils/validate.js";

const router = Router();

function sanitizeUser(u) {
  if (!u) return null;
  const { password_hash, ...safe } = u;
  return safe;
}

// POST /api/auth/signup
router.post("/signup", (req, res) => {
  try {
    const { displayName, username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: "Username, email, and password are required" });
    }

    if (!isValidUsername(username)) {
      return res.status(400).json({ error: "Username must be 3-30 characters and contain only letters, numbers, and underscores" });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Invalid email address format" });
    }

    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({ error: "Password must be between 6 and 128 characters" });
    }

    if (get("SELECT id FROM users WHERE username = ?", [username])) {
      return res.status(409).json({ error: "Username already taken" });
    }
    if (get("SELECT id FROM users WHERE email = ?", [email])) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const id = uuidv4();
    const passwordHash = bcrypt.hashSync(password, 10);
    const now = new Date().toISOString();
    const inviteCode = id.slice(0, 8).toUpperCase();
    const cleanDisplayName = sanitizeText(displayName || username, 50);

    run(`INSERT INTO users (id, username, email, password_hash, display_name, invite_code, join_timestamp, created_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, username, email, passwordHash, cleanDisplayName, inviteCode, now, now, now]);

    const user = get("SELECT * FROM users WHERE id = ?", [id]);
    const token = signToken(id);
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/auth/login
router.post("/login", (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "Invalid email address format" });
    }

    if (password.length > 128) {
      return res.status(400).json({ error: "Invalid password length" });
    }

    const user = get("SELECT * FROM users WHERE email = ?", [email]);
    if (!user) return res.status(401).json({ error: "Invalid email or password" });

    if (!bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    if (user.is_banned) {
      return res.status(403).json({ error: "Account is banned" });
    }

    run("UPDATE users SET last_seen_at = ? WHERE id = ?", [new Date().toISOString(), user.id]);
    const token = signToken(user.id);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

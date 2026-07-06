// ── JWT Authentication Middleware ──────────────────────────────────────────────
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { get, run } from "../db.js";

// Generate a cryptographically secure random secret if JWT_SECRET env var is not set.
// This prevents the use of a hardcoded, guessable secret in production.
const JWT_SECRET = (() => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  const generated = crypto.randomBytes(64).toString("hex");
  console.warn("  ⚠️  WARNING: JWT_SECRET env variable not set. Using a randomly generated secret.");
  console.warn("     Sessions will NOT survive server restarts. Set JWT_SECRET in your environment for production.");
  return generated;
})();

export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = get("SELECT * FROM users WHERE id = ?", [decoded.userId]);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }
    if (user.is_banned) {
      return res.status(403).json({ error: "Account is banned" });
    }
    if (user.is_suspended && user.suspension_end) {
      if (new Date(user.suspension_end) > new Date()) {
        return res.status(403).json({ error: "Account is suspended until " + user.suspension_end });
      }
      run("UPDATE users SET is_suspended = 0, suspension_end = NULL, suspend_reason = NULL WHERE id = ?", [user.id]);
      user.is_suspended = 0;
    }
    run("UPDATE users SET last_seen_at = ? WHERE id = ?", [new Date().toISOString(), user.id]);
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

export function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    req.user = null;
    return next();
  }
  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = get("SELECT * FROM users WHERE id = ?", [decoded.userId]) || null;
  } catch {
    req.user = null;
  }
  next();
}

export function signToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "30d" });
}

export { JWT_SECRET };

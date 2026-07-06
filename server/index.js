// ── Kickday Backend Server ────────────────────────────────────────────────────
import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

// Import database (initializes tables on first run)
import { initDB } from "./db.js";

// Import route modules
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import roomRoutes from "./routes/rooms.js";
import proofRoutes from "./routes/proofs.js";
import notificationRoutes from "./routes/notifications.js";
import leaderboardRoutes from "./routes/leaderboard.js";
import challengeRoutes from "./routes/challenges.js";
import closeFriendsRoutes from "./routes/closeFriends.js";
import referralRoutes from "./routes/referrals.js";
import economyRoutes from "./routes/economy.js";
import imageRoutes from "./routes/images.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

// ── Security Headers & CORS ──────────────────────────────────────────────────
app.disable("x-powered-by");

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
      imgSrc: ["'self'", "data:", "blob:", "/uploads/*", "http://localhost:3001", "http://localhost:5173"],
      connectSrc: ["'self'", "http://localhost:3001", "http://localhost:5173", "ws://localhost:5173"],
      frameAncestors: ["'none'"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  frameguard: {
    action: "deny"
  },
  noSniff: true,
  xssFilter: true
}));

const allowedOrigins = process.env.NODE_ENV === "production"
  ? [process.env.FRONTEND_URL || "https://kickday.com"]
  : ["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"];

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));

app.use(express.json({ limit: "5mb" })); // Reduced from 10mb for better DoS protection

// ── Rate Limiting (Protects from DDoS and high API/Server resource bills) ────
const globalLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  limit: 200, // Limit each IP to 200 requests per minute
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." }
});
app.use(globalLimiter);

// Specific strict limits for Auth (signup/login) to prevent brute force
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20, // Max 20 attempts per IP per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many authentication attempts. Please try again after 15 minutes." }
});
app.use("/api/auth", authLimiter);

// Specific strict limits for proof uploads / submissions (to protect storage & AI verification bills)
const proofLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  limit: 10, // Max 10 attempts per 10 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many uploads/proofs submitted. Please try again later." }
});
app.use("/api/proofs", proofLimiter);
app.use("/api/images/upload", proofLimiter);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploaded images as static files
app.use("/uploads", express.static(uploadsDir));

// ── API Routes ────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/proofs", proofRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/challenges", challengeRoutes);
app.use("/api/close-friends", closeFriendsRoutes);
app.use("/api/referrals", referralRoutes);
app.use("/api/economy", economyRoutes);
app.use("/api/images", imageRoutes);

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── 404 handler for unknown API routes ────────────────────────────────────────
app.use("/api/*", (req, res) => {
  res.status(404).json({ error: "API route not found" });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ── Start server ──────────────────────────────────────────────────────────────
(async () => {
  try {
    await initDB();
    app.listen(PORT, () => {
      console.log(`\n  ⚡ Kickday API server running on http://localhost:${PORT}`);
      console.log(`  📁 Database: ${path.join(__dirname, "kickday.db")}`);
      console.log(`  📷 Uploads:  ${uploadsDir}\n`);
    });
  } catch (err) {
    console.error("Failed to initialize database:", err);
    process.exit(1);
  }
})();

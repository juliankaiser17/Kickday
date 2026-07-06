# ⚡ Kickday — Gamified Accountability & Habit Tracking

Kickday is a gamified social accountability and habit-tracking platform designed to make consistency fun. Join goal-driven rooms, maintain streaks, and complete peer-verified challenges to earn XP, level up, and unlock achievements. 

Featuring **Duolingo-inspired custom vector animations** and a **hardened server-side security infrastructure**, Kickday ensures a secure, satisfying, and interactive user experience.

---

## ✨ Features

### 🎮 Gamified Consistency
- **Goal-Driven Rooms:** Join or create custom group rooms with target goals, niche tags, and member limits.
- **Bouncy Streaks:** Keep the momentum going! Maintain streaks and buy/use "Streak Freezes" with your earned XP.
- **Verified Proofs:** Upload images, links, or notes to prove your daily consistency. Submissions are verified via AI and community voting.
- **Social Challenges:** Send direct challenges to other users with custom stakes and durations.
- **Leaderboards:** Climb the rank tiers (Bronze, Silver, Gold, Platinum, Diamond, Legend) on the global leaderboard.

### 🎨 Duolingo-Inspired UX & Animations
- **Custom Vector Particles:** No generic text emojis! Celebrations trigger custom-rendered golden star SVGs, flame SVGs, heart SVGs, and cascading ribbons.
- **Squishy Micro-interactions:** Buttons squish down and cards lift on hover, offering tactile desktop interactions.
- **Sound Feedback:** In-app audio chime cues match milestones, XP ticks, streak updates, and errors.
- **Celebration Modals:** Dynamic level-ups, premium achievement card reveals, and badge unlock animations.

---

## 🔒 Security Hardening

Kickday's entire codebase has been audited and secure-coded to protect user data and prevent exploitation:
- **Secured Authentication:** JWT secrets are generated dynamically via cryptographically secure random bytes on server startup if not defined. Passwords are hash-encrypted using `bcryptjs`.
- **Zero Client-Side Credentials:** Removed insecure plaintext password caching in localStorage and client-side password matching.
- **SQL Injection Defense:** All dynamic updates are strictly checked against column allow-lists (`isAllowedColumn`) and cast to safe types.
- **Input Sanitization:** Built-in helper sanitizes input text string characters to defend against Stored Cross-Site Scripting (XSS).
- **Hardened Uploads:** Restricted multer uploads to valid extensions and matching MIME types (`image/jpeg`, `image/png`, `image/gif`, `image/webp`, `image/svg+xml`) under 5MB.
- **Robust Security Headers:** Full `helmet` configuration with Content-Security-Policy (CSP), frameguard protection, and referrer filters.
- **XP Economy Limits:** Enforced API limits capping manual XP requests to `100` XP, with a strict in-memory daily cap of `500` XP per user.

---

## 🛠️ Technology Stack

- **Frontend:** React, Vite, Vanilla CSS (dynamic variables and keyframe animations).
- **Backend:** Node.js, Express, Multer (file uploads), Helmet (security headers).
- **Database:** SQLite (`sql.js` pure JS wrapper for portable disk persistence).

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18.0.0 or higher)
- npm (v9.0.0 or higher)

### Setup & Installation
1. Clone this repository or open the project folder in your terminal.
2. Install frontend and root dependencies:
   ```bash
   npm install
   ```
3. Install backend server dependencies:
   ```bash
   cd server
   npm install
   cd ..
   ```

### Running Locally
To test the full app locally, you need to run both the frontend and backend servers concurrently:

1. **Start the API Backend Server:**
   ```bash
   npm run server
   ```
   *This starts the Express server on `http://localhost:3001`.*

2. **Start the Frontend Client (in a separate terminal):**
   ```bash
   npm run dev
   ```
   *This starts the Vite React server. Open **`http://localhost:5173`** in your browser.*

---

## 📦 Production Deployment

### Environment Variables
For production deployment, ensure you configure the following environment variables:
- `NODE_ENV`: Set to `production`
- `JWT_SECRET`: A secure random cryptographic string for signing tokens.
- `FRONTEND_URL`: Set to your custom domain (`https://kickday.com`).
- `PORT`: Port for the API server (defaults to `3001`).

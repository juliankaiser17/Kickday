// ── Theme palettes, shared colors, fonts, and CSS keyframes ───────────────────
// Moved verbatim from App.jsx — no value changes.

export const THEMES = {
  default: {
    bg: "#f9f9f8", surface: "#ffffff", surfaceAlt: "#f4f4f2",
    border: "#e8e8e4", borderStrong: "#d0d0c8",
    text: "#111111", textMuted: "#6b7280", textFaint: "#9ca3af",
    headerBg: "#ffffff", navActiveBg: "#f4f4f2",
    inputBg: "#f4f4f2", inputFocus: "#ffffff", inputText: "#111111",
    successBg: "#f0fdf4", successBorder: "#bbf7d0", successText: "#15803d",
    errorBg: "#fef2f2", errorBorder: "#fecaca", errorText: "#dc2626",
    warnBg: "#fff7ed", warnBorder: "#fed7aa", warnText: "#c2410c",
    infoBg: "#fefce8", infoBorder: "#fde047", infoText: "#854d0e",
    hoverBg: "rgba(0,0,0,0.04)", activeBg: "rgba(0,0,0,0.07)",
    isDark: false,
  },
  dark: {
    bg: "#09090b", surface: "#141417", surfaceAlt: "#1c1c20",
    border: "#27272b", borderStrong: "#38383e",
    text: "#f2f2f4", textMuted: "#8a8a96", textFaint: "#52525a",
    headerBg: "#111114", navActiveBg: "#1c1c22",
    inputBg: "#1c1c20", inputFocus: "#24242a", inputText: "#f2f2f4",
    successBg: "#0a2218", successBorder: "#145229", successText: "#4ade80",
    errorBg: "#220d0d", errorBorder: "#6b1717", errorText: "#f87171",
    warnBg: "#1a0e00", warnBorder: "#6a2e00", warnText: "#fb923c",
    infoBg: "#161100", infoBorder: "#5c3500", infoText: "#fbbf24",
    hoverBg: "rgba(255,255,255,0.04)", activeBg: "rgba(255,255,255,0.08)",
    isDark: true,
  },
  cyan: {
    bg: "#f0fbfc", surface: "#ffffff", surfaceAlt: "#e8f8fa",
    border: "#cef0f5", borderStrong: "#a8e4ec",
    text: "#0e3a40", textMuted: "#4a8a92", textFaint: "#7ab8c0",
    headerBg: "#ffffff", navActiveBg: "#e0f5f8",
    inputBg: "#e8f8fa", inputFocus: "#ffffff", inputText: "#0e3a40",
    successBg: "#f0fdf4", successBorder: "#bbf7d0", successText: "#15803d",
    errorBg: "#fef2f2", errorBorder: "#fecaca", errorText: "#dc2626",
    warnBg: "#fff7ed", warnBorder: "#fed7aa", warnText: "#c2410c",
    infoBg: "#fefce8", infoBorder: "#fde047", infoText: "#4a8a92",
    hoverBg: "rgba(0,80,90,0.05)", activeBg: "rgba(0,80,90,0.09)",
    isDark: false,
  },
  pink: {
    bg: "#fdf5f8", surface: "#ffffff", surfaceAlt: "#faeef3",
    border: "#f5d8e8", borderStrong: "#eeb8d0",
    text: "#3a1020", textMuted: "#8a4060", textFaint: "#c080a0",
    headerBg: "#ffffff", navActiveBg: "#faebf2",
    inputBg: "#faeef3", inputFocus: "#ffffff", inputText: "#3a1020",
    successBg: "#f0fdf4", successBorder: "#bbf7d0", successText: "#15803d",
    errorBg: "#fef2f2", errorBorder: "#fecaca", errorText: "#dc2626",
    warnBg: "#fff7ed", warnBorder: "#fed7aa", warnText: "#c2410c",
    infoBg: "#fefce8", infoBorder: "#fde047", infoText: "#8a4060",
    hoverBg: "rgba(80,0,30,0.04)", activeBg: "rgba(80,0,30,0.07)",
    isDark: false,
  },
};

export const SHARED = {
  yellow: "#F5C800", yellowLight: "#fefce8", yellowBorder: "#fde047",
  green: "#16a34a", greenLight: "#f0fdf4",
  red: "#dc2626", redLight: "#fef2f2",
  orange: "#ea580c", orangeLight: "#fff7ed",
};

// ── Sequential animation queue wave colors ────────────────────────────────────
export const WAVE_COLORS = {
  success: "#10b981",
  create:  "#F5C800",
  join:    "#3b82f6",
  warn:    "#f97316",
  danger:  "#ef4444",
  info:    "#7c3aed",
};

// ── Shared font stack for standalone top-level screens ────────────────────────
export const APP_FONT = "'Plus Jakarta Sans',-apple-system,sans-serif";

// ── Shared CSS keyframes (injected once into <head>) ──────────────────────────
export const KD_ANIM_CSS = `
@keyframes kd-flame-flicker{0%,100%{transform:scaleY(1) scaleX(1)}30%{transform:scaleY(1.08) scaleX(0.95)}60%{transform:scaleY(0.94) scaleX(1.06)}}
@keyframes kd-xp-rise{0%{transform:translateY(0);opacity:1}100%{transform:translateY(-40px);opacity:0}}
@keyframes kd-progress-fill{from{stroke-dashoffset:100}to{stroke-dashoffset:var(--kd-dash)}}
@keyframes kd-premium-card-in{0%{opacity:0;transform:translateY(60px) scale(0.85)}60%{transform:translateY(-8px) scale(1.02)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes kd-premium-glow{0%,100%{box-shadow:0 0 20px var(--glow-color, rgba(245,200,0,0.3))}50%{box-shadow:0 0 40px var(--glow-color, rgba(245,200,0,0.6))}}
@keyframes kd-premium-text-in{0%{opacity:0;transform:translateY(12px)}100%{opacity:1;transform:translateY(0)}}
@keyframes kd-premium-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
@keyframes kd-premium-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes kd-premium-particle{0%{opacity:0;transform:translate(0,0) scale(0)}20%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(var(--ds))}}
@keyframes kd-premium-confetti{0%{opacity:0;transform:translateY(0) rotate(0deg) scale(0)}15%{opacity:1}100%{opacity:0;transform:translateY(300px) rotate(720deg) scale(1)}}
@keyframes kd-premium-shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes kd-premium-flame-ignite{0%{transform:scale(0) rotate(-10deg);opacity:0}30%{transform:scale(1.4) rotate(5deg);opacity:1}60%{transform:scale(0.9) rotate(-2deg)}100%{transform:scale(1) rotate(0deg);opacity:1}}
@keyframes kd-premium-crown-drop{0%{transform:translateY(-60px) rotate(-15deg);opacity:0}40%{transform:translateY(6px) rotate(3deg);opacity:1}70%{transform:translateY(-2px) rotate(-1deg)}100%{transform:translateY(0) rotate(0deg);opacity:1}}
@keyframes kd-premium-podium-rise{0%{transform:translateY(100px) scale(0.8);opacity:0}50%{transform:translateY(-6px) scale(1.02)}100%{transform:translateY(0) scale(1);opacity:1}}
@keyframes kd-premium-flip-in{0%{transform:perspective(600px) rotateY(90deg);opacity:0}50%{transform:perspective(600px) rotateY(-10deg)}100%{transform:perspective(600px) rotateY(0deg);opacity:1}}
@keyframes kd-premium-fly-in{0%{transform:translate(-40px,20px) scale(0);opacity:0}50%{transform:translate(4px,-2px) scale(1.15)}100%{transform:translate(0,0) scale(1);opacity:1}}
@keyframes kd-premium-verify-ring{0%{transform:scale(1);box-shadow:0 0 0 0 rgba(34,197,94,0.6)}50%{transform:scale(1.12);box-shadow:0 0 0 12px rgba(34,197,94,0)}100%{transform:scale(1);box-shadow:0 0 0 0 rgba(34,197,94,0)}}
@keyframes kd-premium-spotlight{0%{opacity:0;transform:scale(0.8)}30%{opacity:1;transform:scale(1)}100%{opacity:1;transform:scale(1)}}
@keyframes kd-premium-rare-glow{0%,100%{filter:drop-shadow(0 0 6px var(--glow))}50%{filter:drop-shadow(0 0 18px var(--glow))}}
@keyframes kd-orb-float-1{0%,100%{transform:translate(0,0) scale(1)}25%{transform:translate(30px,-40px) scale(1.1)}50%{transform:translate(-20px,-60px) scale(0.95)}75%{transform:translate(40px,-20px) scale(1.05)}}
@keyframes kd-orb-float-2{0%,100%{transform:translate(0,0) scale(1)}25%{transform:translate(-40px,30px) scale(1.08)}50%{transform:translate(30px,50px) scale(0.92)}75%{transform:translate(-20px,20px) scale(1.03)}}
@keyframes kd-orb-float-3{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(50px,-30px) scale(1.12)}66%{transform:translate(-30px,40px) scale(0.9)}}
@keyframes kd-text-decode{0%{opacity:0;filter:blur(8px);transform:translateY(12px)}30%{opacity:0.6;filter:blur(3px)}100%{opacity:1;filter:blur(0);transform:translateY(0)}}
@keyframes kd-line-draw{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes kd-cursor-pulse{0%,100%{transform:translate(-50%,-50%) scale(1);opacity:0.4}50%{transform:translate(-50%,-50%) scale(1.5);opacity:0.15}}
@keyframes kd-scroll-hint{0%,100%{transform:translateY(0);opacity:1}50%{transform:translateY(8px);opacity:0.4}}
@keyframes kd-toast-in{0%{opacity:0;transform:translateY(20px) scale(0.9);filter:blur(4px)}100%{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}
@keyframes kd-toast-out{0%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-10px) scale(0.95)}}
@keyframes kd-modal-in{0%{opacity:0;transform:scale(0.92) translateY(20px);filter:blur(8px)}100%{opacity:1;transform:scale(1) translateY(0);filter:blur(0)}}
@keyframes kd-modal-out{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(0.95);filter:blur(4px)}}
@keyframes kd-gradient-shift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
@keyframes kd-count-up-pop{0%{transform:scale(1)}50%{transform:scale(1.15)}100%{transform:scale(1)}}
@keyframes kd-grain{0%,100%{transform:translate(0,0)}10%{transform:translate(-5%,-10%)}20%{transform:translate(-15%,5%)}30%{transform:translate(7%,-25%)}40%{transform:translate(-5%,25%)}50%{transform:translate(-15%,10%)}60%{transform:translate(15%,0)}70%{transform:translate(0,15%)}80%{transform:translate(3%,35%)}90%{transform:translate(-10%,10%)}}
@keyframes kdStreakPop{0%{opacity:0;transform:scale(0.5)}60%{transform:scale(1.15)}100%{opacity:1;transform:scale(1)}}
@keyframes kdFlameWiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
@keyframes kd-view-in {
  from { opacity: 0; transform: translateY(12px) scale(0.995); filter: blur(3px); }
  to { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
}
.kd-view-transition {
  animation: kd-view-in 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.kd-duo-bounce {
  transition: transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
}
.kd-duo-bounce:hover {
  transform: scale(1.05) translateY(-3px) !important;
}
.kd-duo-bounce:active {
  transform: scale(0.95) translateY(0) !important;
}

/* ── Duolingo-style keyframes ── */
@keyframes kd-duo-wiggle {
  0%, 100% { transform: rotate(0deg); }
  15% { transform: rotate(-10deg) scale(1.05); }
  30% { transform: rotate(8deg) scale(1.05); }
  45% { transform: rotate(-6deg); }
  60% { transform: rotate(4deg); }
  75% { transform: rotate(-2deg); }
}

@keyframes kd-duo-jump {
  0%, 100% { transform: translateY(0) scale(1); }
  30% { transform: translateY(-15px) scaleY(1.1) scaleX(0.9); }
  50% { transform: translateY(-20px) scale(1); }
  70% { transform: translateY(-5px) scaleY(0.95) scaleX(1.02); }
}

@keyframes kd-duo-sad-shake {
  0%, 100% { transform: translateX(0) rotate(0deg); }
  15% { transform: translateX(-8px) rotate(-3deg); }
  30% { transform: translateX(6px) rotate(2deg); }
  45% { transform: translateX(-6px) rotate(-2deg); }
  60% { transform: translateX(4px) rotate(1deg); }
  75% { transform: translateX(-2px) rotate(0deg); }
}

@keyframes kd-duo-heart-pop {
  0% { transform: scale(0) translateY(0); opacity: 0; }
  15% { transform: scale(1.2) translateY(-10px); opacity: 0.9; }
  100% { transform: scale(0.8) translateY(-80px); opacity: 0; }
}

@keyframes kd-duo-star-burst {
  0% { transform: scale(0) rotate(0deg); opacity: 0; }
  50% { transform: scale(1.3) rotate(180deg); opacity: 1; }
  100% { transform: scale(0.6) rotate(360deg) translate(var(--star-x, 30px), var(--star-y, -30px)); opacity: 0; }
}

@keyframes kd-duo-streak-fire {
  0%, 100% { transform: scale(1) rotate(0deg); filter: drop-shadow(0 0 4px #ff4500); }
  25% { transform: scale(1.08) rotate(-4deg) skewX(-3deg); filter: drop-shadow(0 0 8px #ff8c00); }
  50% { transform: scale(0.95) rotate(3deg) skewX(2deg); filter: drop-shadow(0 0 12px #ff4500); }
  75% { transform: scale(1.05) rotate(-2deg) skewX(-1deg); filter: drop-shadow(0 0 6px #ffd700); }
}

@keyframes kd-duo-confetti-fall {
  0% { transform: translateY(-50px) rotate(0deg); opacity: 1; }
  100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
}

@keyframes kd-duo-progress-glow {
  0%, 100% { box-shadow: 0 0 4px rgba(22, 163, 74, 0.4); }
  50% { box-shadow: 0 0 12px rgba(22, 163, 74, 0.8), 0 0 2px rgba(255, 255, 255, 0.5) inset; }
}

@keyframes kd-duo-coin-flip {
  0% { transform: rotateY(0deg) scale(1); }
  50% { transform: rotateY(180deg) scale(1.2) translateY(-15px); }
  100% { transform: rotateY(360deg) scale(1) translateY(0); }
}

@keyframes kd-duo-tada {
  0% { transform: scale(1); }
  10%, 20% { transform: scale(0.9) rotate(-3deg); }
  30%, 50%, 70%, 90% { transform: scale(1.15) rotate(3deg); }
  40%, 60%, 80% { transform: scale(1.15) rotate(-3deg); }
  100% { transform: scale(1) rotate(0); }
}

@keyframes kd-duo-rubber-band {
  0% { transform: scale(1); }
  30% { transform: scaleX(1.25) scaleY(0.75); }
  40% { transform: scaleX(0.75) scaleY(1.25); }
  50% { transform: scaleX(1.15) scaleY(0.85); }
  65% { transform: scaleX(0.95) scaleY(1.05); }
  75% { transform: scaleX(1.05) scaleY(0.95); }
  100% { transform: scaleX(1) scaleY(1); }
}

@keyframes kd-duo-slide-up {
  from { transform: translateY(30px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

@keyframes kd-duo-slide-down {
  from { transform: translateY(-30px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

@keyframes kd-duo-sparkle {
  0%, 100% { transform: scale(0.3); opacity: 0.2; }
  50% { transform: scale(1.2); opacity: 1; filter: drop-shadow(0 0 4px #ffd700); }
}

@keyframes kd-duo-shake-x {
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-6px); }
  40%, 80% { transform: translateX(6px); }
}

@keyframes kd-duo-success-check {
  0% { stroke-dashoffset: 50; }
  100% { stroke-dashoffset: 0; }
}

@keyframes kd-duo-level-up-burst {
  0% { transform: scale(0.5); opacity: 1; box-shadow: 0 0 0 0px rgba(245, 200, 0, 0.7); }
  100% { transform: scale(1.2); opacity: 0; box-shadow: 0 0 0 40px rgba(245, 200, 0, 0); }
}

@keyframes kd-duo-bounce-in {
  0% { transform: scale(0.3); opacity: 0; }
  50% { transform: scale(1.05); opacity: 0.8; }
  70% { transform: scale(0.9); opacity: 0.9; }
  100% { transform: scale(1); opacity: 1; }
}

@keyframes kd-duo-float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-8px) rotate(1.5deg); }
}

@keyframes kd-duo-pulse-glow {
  0%, 100% { filter: drop-shadow(0 0 2px rgba(245, 200, 0, 0.4)); }
  50% { filter: drop-shadow(0 0 10px rgba(245, 200, 0, 0.8)); }
}

/* ── CSS Utility Classes ── */
.kd-duo-wiggle:hover {
  animation: kd-duo-wiggle 0.6s ease-in-out;
}

.kd-duo-jump-active {
  animation: kd-duo-jump 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.kd-duo-squish {
  transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.kd-duo-squish:active {
  transform: scale(0.92) scaleY(0.85);
}

.kd-duo-card-hover {
  transition: all 0.25s cubic-bezier(0.25, 0.8, 0.25, 1);
  border-bottom: 4px solid var(--border-strong, #d0d0c8) !important;
}
.kd-duo-card-hover:hover {
  transform: translateY(-4px);
  border-bottom-width: 6px !important;
  box-shadow: 0 8px 16px rgba(0,0,0,0.06);
}
.kd-duo-card-hover:active {
  transform: translateY(2px);
  border-bottom-width: 2px !important;
}

.kd-duo-success-flash {
  animation: kd-duo-progress-glow 1.5s infinite;
}

.kd-duo-streak-active {
  animation: kd-duo-streak-fire 1.2s infinite ease-in-out;
}

.kd-duo-float-item {
  animation: kd-duo-float 3s ease-in-out infinite;
}

.kd-duo-pulse-item {
  animation: kd-duo-pulse-glow 2s infinite ease-in-out;
}

.kd-duo-entrance-slide {
  animation: kd-duo-slide-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.kd-duo-bounce-entrance {
  animation: kd-duo-bounce-in 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
}

.kd-duo-stagger > * {
  opacity: 0;
  animation: kd-duo-slide-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.kd-duo-stagger > *:nth-child(1) { animation-delay: 0.05s; }
.kd-duo-stagger > *:nth-child(2) { animation-delay: 0.1s; }
.kd-duo-stagger > *:nth-child(3) { animation-delay: 0.15s; }
.kd-duo-stagger > *:nth-child(4) { animation-delay: 0.2s; }
.kd-duo-stagger > *:nth-child(5) { animation-delay: 0.25s; }
`;

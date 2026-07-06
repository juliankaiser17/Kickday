// ── Input Validation & Sanitization Helpers ──────────────────────────────────

/**
 * Validate email format using a standard regex.
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  if (!email || typeof email !== "string") return false;
  // RFC 5322 simplified — covers the vast majority of real-world addresses
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return re.test(email) && email.length <= 254;
}

/**
 * Validate username: alphanumeric + underscore, 3-30 characters.
 * @param {string} username
 * @returns {boolean}
 */
export function isValidUsername(username) {
  if (!username || typeof username !== "string") return false;
  return /^[a-zA-Z0-9_]{3,30}$/.test(username);
}

/**
 * Sanitize a text string to prevent stored XSS.
 * Strips dangerous HTML/script content while preserving normal text.
 * @param {string} text
 * @param {number} [maxLen=5000]
 * @returns {string}
 */
export function sanitizeText(text, maxLen = 5000) {
  if (text === null || text === undefined) return "";
  if (typeof text !== "string") return String(text).slice(0, maxLen);
  return text
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;")
    .slice(0, maxLen);
}

/**
 * Validate that a value is a safe positive integer within bounds.
 * @param {*} value
 * @param {number} [min=0]
 * @param {number} [max=1000000]
 * @returns {number|null} The parsed integer or null if invalid
 */
export function safeInt(value, min = 0, max = 1000000) {
  const n = parseInt(value, 10);
  if (isNaN(n) || n < min || n > max) return null;
  return n;
}

/**
 * Validate that a value is a safe positive number (float) within bounds.
 * @param {*} value
 * @param {number} [min=0]
 * @param {number} [max=1000000]
 * @returns {number|null}
 */
export function safeNumber(value, min = 0, max = 1000000) {
  const n = parseFloat(value);
  if (isNaN(n) || !isFinite(n) || n < min || n > max) return null;
  return n;
}

/**
 * Validate a SQL column name against an allowlist.
 * Provides defense-in-depth for parameterized column names.
 * @param {string} key
 * @param {string[]} allowed
 * @returns {boolean}
 */
export function isAllowedColumn(key, allowed) {
  if (!key || typeof key !== "string") return false;
  // Must be in the allowed list AND match a safe identifier pattern
  return allowed.includes(key) && /^[a-z_][a-z0-9_]*$/.test(key);
}

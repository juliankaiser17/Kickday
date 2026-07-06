// ── Image Upload Routes ───────────────────────────────────────────────────────
import { Router } from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from "uuid";
import { requireAuth } from "../middleware/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.join(__dirname, "..", "uploads");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, uuidv4() + ext);
  },
});

const upload = multer({
  storage,
  limits: { 
    fileSize: 5 * 1024 * 1024, // Reduced to 5MB max (more than enough for proof photos)
    files: 1 
  },
  fileFilter: (req, file, cb) => {
    const allowedExts = /\.(jpg|jpeg|png|gif|webp|svg)$/i;
    const allowedMimeTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "image/svg+xml"
    ];
    
    const ext = path.extname(file.originalname);
    const hasValidExt = allowedExts.test(ext);
    const hasValidMime = allowedMimeTypes.includes(file.mimetype);

    if (hasValidExt && hasValidMime) {
      cb(null, true);
    } else {
      cb(new Error("Only standard image files (JPG, PNG, GIF, WEBP, SVG) are allowed"), false);
    }
  },
});

const router = Router();
const uploadSingle = upload.single("image");

// POST /api/images/upload — upload an image
router.post("/upload", requireAuth, (req, res) => {
  uploadSingle(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || "File upload failed" });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided" });
    }

    // Build a URL that will be served by the static middleware
    const url = `/uploads/${req.file.filename}`;
    res.json({ url });
  });
});

export default router;

import { Router } from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { createPdfFromImages } from "../utils/pdfConverter.js";
import { authRequired } from "../middleware/auth.js";

const router = Router();

// Multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dest = path.join(process.cwd(), "uploads", "images");
    cb(null, dest);
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, unique + ext);
  },
});
const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/png"];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error("Only JPG/PNG images allowed"));
};
const upload = multer({ storage, fileFilter });

// Build PDF from multiple images
router.post("/build", authRequired, upload.array("images", 20), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No images uploaded" });
    }
    const imagePaths = req.files.map((f) => f.path);
    const outName = Date.now() + "-" + Math.round(Math.random() * 1e9) + ".pdf";
    const outPath = path.join(process.cwd(), "uploads", "generated", outName);

    await createPdfFromImages(imagePaths, outPath);

    // Build public URL path (served via /uploads)
    const publicPath = "/uploads/generated/" + outName;

    res.json({ file: publicPath });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

export default router;

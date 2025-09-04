import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "node:path";
import fs from "node:fs";

import authRoutes from "./routes/auth.js";
import noteRoutes from "./routes/notes.js";
import pdfRoutes from "./routes/pdf.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: ["http://localhost:5173", "http://127.0.0.1:5173"], credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));

// Ensure uploads folders exist
const uploadsDir = path.join(process.cwd(), "uploads");
const imagesDir = path.join(uploadsDir, "images");
const generatedDir = path.join(uploadsDir, "generated");
[uploadsDir, imagesDir, generatedDir].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Static serving for uploads (to download generated PDFs)
app.use("/uploads", express.static(uploadsDir));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/pdf", pdfRoutes);

// Health check
app.get("/", (req, res) => res.json({ ok: true, message: "Notes + PDF Scanner API" }));

// MongoDB connect (optional if MONGO_URI provided)
const MONGO_URI = process.env.MONGO_URI;
if (MONGO_URI) {
  mongoose
    .connect(MONGO_URI)
    .then(() => {
      console.log("✅ Connected to MongoDB");
      app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
    })
    .catch((err) => {
      console.error("❌ MongoDB connection failed:", err.message);
      process.exit(1);
    });
} else {
  console.warn("⚠️  No MONGO_URI provided. Please set it in .env to enable database features.");
  app.listen(PORT, () => console.log(`🚀 Server running (no DB) on http://localhost:${PORT}`));
}

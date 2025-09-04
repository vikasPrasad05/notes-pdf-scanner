import { Router } from "express";
import Note from "../models/Note.js";
import { authRequired } from "../middleware/auth.js";

const router = Router();

// Create note
router.post("/", authRequired, async (req, res) => {
  const { title, content } = req.body;
  if (!title) return res.status(400).json({ error: "title is required" });
  const note = await Note.create({ userId: req.user.id, title, content: content || "" });
  res.json(note);
});

// List notes
router.get("/", authRequired, async (req, res) => {
  const notes = await Note.find({ userId: req.user.id }).sort({ updatedAt: -1 });
  res.json(notes);
});

// Update note
router.put("/:id", authRequired, async (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;
  const note = await Note.findOneAndUpdate(
    { _id: id, userId: req.user.id },
    { $set: { title, content } },
    { new: true }
  );
  if (!note) return res.status(404).json({ error: "note not found" });
  res.json(note);
});

// Delete note
router.delete("/:id", authRequired, async (req, res) => {
  const { id } = req.params;
  const note = await Note.findOneAndDelete({ _id: id, userId: req.user.id });
  if (!note) return res.status(404).json({ error: "note not found" });
  res.json({ ok: true });
});

export default router;

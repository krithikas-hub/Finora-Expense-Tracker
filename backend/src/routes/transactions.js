import { Router } from "express";
import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";
import protect from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/", async (req, res) => {
  const items = await Transaction.find({ user: req.userId }).sort({ date: -1, createdAt: -1 });
  res.json(items);
});

router.post("/", async (req, res) => {
  try {
    const { title, amount, type, category, date } = req.body;
    if (!title?.trim() || !category?.trim() || !["income", "expense"].includes(type) || !(Number(amount) > 0)) {
      return res.status(400).json({ message: "Enter a title, valid amount, type and category." });
    }
    const item = await Transaction.create({
      user: req.userId, title: title.trim(), amount: Number(amount), type,
      category: category.trim(), date: date ? new Date(date) : new Date()
    });
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ message: "Could not save transaction.", detail: error.message });
  }
});

router.put("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid transaction." });
  const { title, amount, type, category, date } = req.body;
  const item = await Transaction.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { title, amount: Number(amount), type, category, date },
    { new: true, runValidators: true }
  );
  if (!item) return res.status(404).json({ message: "Transaction not found." });
  res.json(item);
});

router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid transaction." });
  const item = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!item) return res.status(404).json({ message: "Transaction not found." });
  res.json({ message: "Transaction deleted." });
});

export default router;

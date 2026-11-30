
import { Router } from "express";
import mongoose from "mongoose";
import Goal from "../models/Goal.js";
import Transaction from "../models/Transaction.js";
import protect from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/", async (req, res) => {
  const goals = await Goal.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json(goals);
});

router.post("/", async (req, res) => {
  try {
    const { name, targetAmount, savedAmount = 0, dueDate } = req.body;

    if (!name?.trim() || !(Number(targetAmount) > 0) || Number(savedAmount) < 0) {
      return res.status(400).json({ message: "Enter a goal name and valid amounts." });
    }

    const goal = await Goal.create({
      user: req.userId,
      name: name.trim(),
      targetAmount: Number(targetAmount),
      savedAmount: Number(savedAmount),
      dueDate: dueDate || null
    });

    res.status(201).json(goal);
  } catch (error) {
    res.status(400).json({ message: "Could not save goal.", detail: error.message });
  }
});

// Add money to a savings goal and record a transaction
router.post("/:id/contribute", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid goal." });
  }

  const amount = Number(req.body.amount);

  if (!Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({ message: "Enter a valid amount." });
  }

  const session = await mongoose.startSession();

  try {
    let updatedGoal;

    await session.withTransaction(async () => {
      const goal = await Goal.findOne({
        _id: req.params.id,
        user: req.userId
      }).session(session);

      if (!goal) {
        throw new Error("Goal not found.");
      }

      const newAmount = Number(goal.savedAmount) + amount;

      if (newAmount > Number(goal.targetAmount)) {
        throw new Error("Amount exceeds your remaining goal.");
      }

      goal.savedAmount = newAmount;
      await goal.save({ session });

      await Transaction.create([{
        user: req.userId,
        title: `Savings contribution - ${goal.name}`,
        amount,
        type: "expense",
        category: "Savings",
        date: new Date()
      }], { session });

      updatedGoal = goal;
    });

    res.json({
      message: "Savings added successfully.",
      goal: updatedGoal
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || "Could not add money."
    });
  } finally {
    await session.endSession();
  }
});

router.put("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid goal." });
  }

  const { name, targetAmount, savedAmount, dueDate } = req.body;

  const goal = await Goal.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    {
      name,
      targetAmount: Number(targetAmount),
      savedAmount: Number(savedAmount),
      dueDate: dueDate || null
    },
    { new: true, runValidators: true }
  );

  if (!goal) return res.status(404).json({ message: "Goal not found." });

  res.json(goal);
});

router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid goal." });
  }

  const goal = await Goal.findOneAndDelete({
    _id: req.params.id,
    user: req.userId
  });

  if (!goal) return res.status(404).json({ message: "Goal not found." });

  res.json({ message: "Goal deleted." });
});

export default router;

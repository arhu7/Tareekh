import { Router } from "express";
import mongoose from "mongoose";
import Event from "../models/Event.js";
import { simulate } from "../lib/ripple.js";

const router = Router();
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/events?q=akbar&era=Golden%20Age
router.get("/", async (req, res) => {
  const { q, era } = req.query;
  const filter = {};
  if (era) filter.era = era;
  if (q) {
    // Case-insensitive keyword search, like searchEvent() in the C++ prototype.
    const rx = new RegExp(escape(String(q)), "i");
    filter.$or = [{ title: rx }, { description: rx }, { emperor: rx }, { location: rx }, { tags: rx }];
  }
  res.json(await Event.find(filter).sort({ order: 1 }).lean());
});

// GET /api/events/ripple  -> the canonical score curve
router.get("/ripple", async (_req, res) => {
  res.json(simulate(await Event.find().lean()));
});

// GET /api/events/:idOrSlug  -> one event, plus its previous and next neighbours
router.get("/:key", async (req, res) => {
  const { key } = req.params;
  const event = mongoose.isValidObjectId(key) ? await Event.findById(key).lean() : await Event.findOne({ slug: key }).lean();
  if (!event) return res.status(404).json({ error: "Event not found." });
  const [prev, next] = await Promise.all([
    Event.findOne({ order: { $lt: event.order } }).sort({ order: -1 }).select("slug title year").lean(),
    Event.findOne({ order: { $gt: event.order } }).sort({ order: 1 }).select("slug title year").lean(),
  ]);
  res.json({ event, prev, next });
});

export default router;

import { Router } from "express";
import Ruler from "../models/Ruler.js";

const router = Router();

// GET /api/rulers -> { mughals, contemporaries, eras }
router.get("/", async (_req, res) => {
  const [mughals, contemporaries, eras] = await Promise.all([
    Ruler.find({ dataset: "monarchs_asia", isMughal: true }).sort({ reignStart: 1, sourceId: 1 }).lean(),
    Ruler.find({ dataset: "monarchs_asia", isMughal: false, mughalContact: true }).sort({ reignStart: 1 }).lean(),
    Ruler.find({ dataset: "indian_rulers" }).sort({ reignStart: 1 }).lean(),
  ]);
  res.json({ mughals, contemporaries, eras });
});

export default router;

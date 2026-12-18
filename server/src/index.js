import "dotenv/config";
import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectDB } from "./db.js";
import { seedIfEmpty } from "./seed/seed.js";
import authRoutes from "./routes/auth.js";
import eventRoutes from "./routes/events.js";
import timelineRoutes from "./routes/timelines.js";
import rulerRoutes from "./routes/rulers.js";
import scenarioRoutes from "./routes/scenarios.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors());
app.use(express.json({ limit: "200kb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/timelines", timelineRoutes);
app.use("/api/rulers", rulerRoutes);
app.use("/api/scenarios", scenarioRoutes);

app.get("/api/about", (_req, res) => {
  const file = path.join(here, "../data/mughal_empire_intro.json");
  if (!fs.existsSync(file)) return res.json({ text: "", source: "https://en.wikipedia.org/wiki/Mughal_Empire" });
  res.json(JSON.parse(fs.readFileSync(file, "utf8")));
});

app.use("/api", (_req, res) => res.status(404).json({ error: "Not found." }));

// In production, serve the built React app from client/dist.
const dist = path.resolve(here, "../../client/dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get("/{*splat}", (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === "ValidationError") return res.status(400).json({ error: err.message });
  res.status(500).json({ error: "Something went wrong in the royal archives." });
});

const port = Number(process.env.PORT) || 5050;
await connectDB();
await seedIfEmpty();
app.listen(port, () => console.log(`[api] Tareekh API listening on http://localhost:${port}`));

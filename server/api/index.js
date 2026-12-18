// Vercel serverless entry. vercel.json rewrites every request here; Express
// still sees the original URL (/api/events, /api/auth/login, ...).
import app from "../src/app.js";

export default app;

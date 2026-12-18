// Local entry point: npm run dev / npm start. Vercel uses api/index.js instead.
import app, { ensureReady } from "./app.js";

const port = Number(process.env.PORT) || 5050;
await ensureReady();
app.listen(port, () => console.log(`[api] Tareekh API listening on http://localhost:${port}`));

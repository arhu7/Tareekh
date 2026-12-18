// npm run seed  ->  wipes and re-seeds events, rulers and sample timelines.
import "dotenv/config";
import { connectDB, disconnectDB } from "../db.js";
import { seedIfEmpty } from "./seed.js";

await connectDB();
await seedIfEmpty({ force: true });
await disconnectDB();
console.log("[seed] done");

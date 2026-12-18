import mongoose from "mongoose";

let memoryServer = null;

// Connects to MONGO_URI when set; otherwise starts an in-memory MongoDB so the
// project runs on a machine without MongoDB installed.
export async function connectDB() {
  let uri = process.env.MONGO_URI?.trim();
  if (!uri && process.env.VERCEL) throw new Error("MONGO_URI is not set. Add your MongoDB Atlas connection string in the Vercel project settings.");
  if (!uri) {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri("tareekh");
    console.log("[db] MONGO_URI not set: using in-memory MongoDB (data resets on restart)");
  }
  await mongoose.connect(uri);
  console.log(`[db] connected to ${mongoose.connection.host}/${mongoose.connection.name}`);
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}

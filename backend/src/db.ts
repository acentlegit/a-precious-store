import mongoose from "mongoose";

export let mongoConnected = false;

export async function connectMongo(): Promise<void> {
  const url = process.env.MONGO_URL;
  if (!url) {
    console.warn("⚠️ No MONGO_URL — using in-memory user store (signup/login only).");
    return;
  }
  try {
    await mongoose.connect(url);
    mongoConnected = true;
    console.log("✅ MongoDB connected");
  } catch (e) {
    console.warn("⚠️ MongoDB not available — using in-memory user store.", (e as Error).message);
  }
}

import mongoose from "mongoose";
import { createHash } from "node:crypto";
export const hash = (x) => createHash("sha256").update(x).digest("hex");
async function initialize() {
  if (!process.env.MONGODB_URI) throw Error("Configure MONGODB_URI");
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 8000,
    maxPoolSize: 5,
    minPoolSize: 0,
  });
  const db = mongoose.connection.db;
  const users = db.collection("users"),
    sessions = db.collection("sessions"),
    files = db.collection("records"),
    limits = db.collection("limits");
  await Promise.all([
    users.createIndex({ email: 1 }, { unique: true }),
    sessions.createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
    limits.createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
    files.createIndex({ owner: 1, updated: -1 }),
  ]);
  return { users, sessions, files, limits };
}

let ready;
export async function connect() {
  if (!ready)
    ready = initialize().catch((e) => {
      ready = null;
      throw e;
    });
  return ready;
}
export async function validateSession(value) {
  if (!value) return null;
  const { sessions } = await connect();
  return sessions.findOne({ _id: hash(value), expires: { $gt: new Date() } });
}

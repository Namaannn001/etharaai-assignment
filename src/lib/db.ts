import mongoose from "mongoose";
import { getEnv } from "@/lib/env";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached = global.mongooseCache ?? { conn: null, promise: null };
global.mongooseCache = cached;

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(getEnv("MONGODB_URI"), {
      dbName: "project_management",
    });
  }

  cached.conn = await cached.promise;
  const host = cached.conn.connection.host;
  console.log(`MongoDB connected successfully: ${host}`);
  return cached.conn;
}

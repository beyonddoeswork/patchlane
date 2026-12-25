import { connectToDatabase } from "@/lib/mongodb";

interface RateLimitOptions {
  key: string;       // Unique identifier, e.g. "contact:1.2.3.4"
  limit: number;     // Max requests allowed in the window
  windowMs: number;  // Time window in milliseconds
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "unknown";
}

let ttlIndexEnsured = false;

export async function checkRateLimit({
  key,
  limit,
  windowMs,
}: RateLimitOptions): Promise<RateLimitResult> {
  const { db } = await connectToDatabase();
  const collection = db.collection("rate_limits");

  // Ensure MongoDB automatically cleans up expired rate-limit documents
  if (!ttlIndexEnsured) {
    collection
      .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
      .catch(() => {});
    ttlIndexEnsured = true;
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + windowMs);

  const existing = await collection.findOne({ key });

  if (!existing || existing.expiresAt <= now) {
    await collection.updateOne(
      { key },
      { $set: { key, count: 1, expiresAt } },
      { upsert: true }
    );
    return {
      allowed: true,
      remaining: limit - 1,
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= limit) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.expiresAt.getTime() - now.getTime()) / 1000)
    );
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  const updated = await collection.findOneAndUpdate(
    { key },
    { $inc: { count: 1 } },
    { returnDocument: "after" }
  );

  const newCount = updated?.count ?? existing.count + 1;
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((existing.expiresAt.getTime() - now.getTime()) / 1000)
  );

  return {
    allowed: newCount <= limit,
    remaining: Math.max(0, limit - newCount),
    retryAfterSeconds,
  };
}
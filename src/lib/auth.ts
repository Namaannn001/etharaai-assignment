import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";
import { getEnv } from "@/lib/env";
import { ApiError } from "@/lib/errors";

export type AuthTokenPayload = {
  userId: string;
  email: string;
  name: string;
};

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function comparePassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signAuthToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, getEnv("JWT_SECRET"), { expiresIn: "7d" });
}

function extractBearerToken(request: NextRequest): string {
  const authorization = request.headers.get("authorization");
  if (!authorization || !authorization.startsWith("Bearer ")) {
    throw new ApiError(401, "Missing or invalid authorization header");
  }
  return authorization.slice("Bearer ".length).trim();
}

export function requireAuth(request: NextRequest): AuthTokenPayload {
  const token = extractBearerToken(request);

  try {
    const payload = jwt.verify(token, getEnv("JWT_SECRET"));
    if (
      typeof payload === "object" &&
      payload &&
      "userId" in payload &&
      "email" in payload &&
      "name" in payload
    ) {
      return payload as AuthTokenPayload;
    }
    throw new ApiError(401, "Invalid token payload");
  } catch {
    throw new ApiError(401, "Invalid or expired token");
  }
}

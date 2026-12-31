import type { RequestHandler } from "express";
import { verifyToken } from "@clerk/backend";

/** Resolves a Clerk session token to the user id, or returns null when it is invalid. */
export type VerifyUser = (token: string) => Promise<string | null>;

export function clerkVerifier(secretKey: string): VerifyUser {
  return async (token) => {
    try {
      const payload = await verifyToken(token, { secretKey });
      return payload.sub || null;
    } catch {
      return null;
    }
  };
}

export function requireUser(verify: VerifyUser): RequestHandler {
  return async (req, res, next) => {
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    const userId = token ? await verify(token) : null;
    if (!userId) {
      res.status(401).json({ error: "Sign in required" });
      return;
    }
    res.locals.userId = userId;
    next();
  };
}

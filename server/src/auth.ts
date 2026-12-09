import jwt from "jsonwebtoken";
import { NextFunction, Request, Response } from "express";
import { resolveJwtSecret } from "./config.js";

// Resolved once at startup; throws in production when JWT_SECRET is missing or weak.
const SECRET = resolveJwtSecret();

export interface AuthUser {
  id: number;
  name: string;
}

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthUser;
  }
}

export function signToken(user: AuthUser): string {
  return jwt.sign({ sub: String(user.id), name: user.name }, SECRET, { expiresIn: "7d" });
}

/** Rejects the request with 401 unless it carries a valid `Authorization: Bearer <token>`. */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Sign in required" });
  try {
    const payload = jwt.verify(token, SECRET) as jwt.JwtPayload;
    req.user = { id: Number(payload.sub), name: String(payload.name) };
    next();
  } catch {
    res.status(401).json({ error: "Sign in required" });
  }
}

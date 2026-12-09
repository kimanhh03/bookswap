import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { Knex } from "knex";
import { EmailTakenError, userService } from "../services/users.js";
import { requireAuth, signToken } from "../auth.js";

const signupSchema = z.object({
  email: z.string().trim().email("Email is not valid"),
  name: z.string().trim().min(1, "Name is required").max(80, "Name must be at most 80 characters"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72, "Password is too long"),
});

const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required"),
  password: z.string().min(1, "Password is required"),
});

export function authRouter(db: Knex): Router {
  const router = Router();
  const users = userService(db);

  router.post("/signup", async (req, res) => {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    try {
      const user = await users.register(parsed.data.email, parsed.data.name, parsed.data.password);
      res.status(201).json({ user, token: signToken(user) });
    } catch (err) {
      if (err instanceof EmailTakenError) return res.status(409).json({ error: err.message });
      throw err;
    }
  });

  // 10 failed attempts per client per 15 minutes; successful sign-ins do not count.
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many sign-in attempts. Try again in 15 minutes." },
  });

  router.post("/login", loginLimiter, async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    const user = await users.verify(parsed.data.email, parsed.data.password);
    if (!user) return res.status(401).json({ error: "Invalid email or password" });
    res.json({ user, token: signToken(user) });
  });

  router.get("/me", requireAuth, async (req, res) => {
    const user = await users.get(req.user!.id);
    if (!user) return res.status(401).json({ error: "Sign in required" });
    res.json({ user });
  });

  return router;
}

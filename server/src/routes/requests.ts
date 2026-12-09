import { Router } from "express";
import { z } from "zod";
import { Knex } from "knex";
import { requireAuth } from "../auth.js";
import { RequestRuleError, requestService } from "../services/requests.js";

const createSchema = z.object({
  message: z.string().trim().max(300, "Message must be at most 300 characters").default(""),
});

/** Mounted at /api/books/:bookId/requests */
export function bookRequestsRouter(db: Knex): Router {
  const router = Router({ mergeParams: true });
  const requests = requestService(db);

  router.post("/", requireAuth, async (req, res) => {
    const parsed = createSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    try {
      const created = await requests.create(Number(req.params.bookId), req.user!.id, parsed.data.message);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof RequestRuleError) return res.status(err.status).json({ error: err.message });
      throw err;
    }
  });

  return router;
}

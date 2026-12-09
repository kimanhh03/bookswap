import { Router } from "express";
import { z } from "zod";
import { Knex } from "knex";
import { bookService } from "../services/books.js";
import { requireAuth } from "../auth.js";

export const bookInputSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120, "Title must be at most 120 characters"),
  author: z.string().trim().max(80, "Author must be at most 80 characters").optional().nullable(),
  courseCode: z.string().trim().max(20, "Course code must be at most 20 characters").optional().nullable(),
  condition: z.enum(["new", "good", "worn"]).default("good"),
});

export function booksRouter(db: Knex): Router {
  const router = Router();
  const books = bookService(db);

  const searchSchema = z.object({
    q: z.string().max(100).optional(),
    includeLent: z.enum(["true", "false"]).optional(),
  });

  router.get("/", async (req, res) => {
    const parsed = searchSchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ error: "Invalid search" });
    res.json(await books.search({ q: parsed.data.q, includeLent: parsed.data.includeLent === "true" }));
  });

  router.get("/mine", requireAuth, async (req, res) => {
    res.json(await books.listByOwner(req.user!.id));
  });

  router.get("/:id", async (req, res) => {
    const book = await books.get(Number(req.params.id));
    if (!book) return res.status(404).json({ error: "Book not found" });
    res.json(book);
  });

  router.post("/", requireAuth, async (req, res) => {
    const parsed = bookInputSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    res.status(201).json(await books.create(req.user!.id, parsed.data));
  });

  router.put("/:id", requireAuth, async (req, res) => {
    const parsed = bookInputSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    const existing = await books.get(Number(req.params.id));
    if (!existing) return res.status(404).json({ error: "Book not found" });
    if (existing.ownerId !== req.user!.id) return res.status(403).json({ error: "You can only edit your own books" });
    res.json(await books.update(existing.id, parsed.data));
  });

  router.delete("/:id", requireAuth, async (req, res) => {
    const existing = await books.get(Number(req.params.id));
    if (!existing) return res.status(404).json({ error: "Book not found" });
    if (existing.ownerId !== req.user!.id) return res.status(403).json({ error: "You can only delete your own books" });
    // Deleting would cascade-delete the accepted request and the borrower would lose the record.
    if (existing.status === "lent") {
      return res.status(409).json({ error: "This book is lent – mark it returned before deleting it" });
    }
    await books.remove(existing.id);
    res.status(204).end();
  });

  return router;
}

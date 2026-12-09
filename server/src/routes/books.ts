import { Router } from "express";
import { z } from "zod";
import { Knex } from "knex";
import { bookService } from "../services/books.js";

export const bookInputSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120, "Title must be at most 120 characters"),
  author: z.string().trim().max(80, "Author must be at most 80 characters").optional().nullable(),
  courseCode: z.string().trim().max(20, "Course code must be at most 20 characters").optional().nullable(),
  condition: z.enum(["new", "good", "worn"]).default("good"),
});

export function booksRouter(db: Knex): Router {
  const router = Router();
  const books = bookService(db);

  router.get("/", async (_req, res) => {
    res.json(await books.list());
  });

  router.get("/:id", async (req, res) => {
    const book = await books.get(Number(req.params.id));
    if (!book) return res.status(404).json({ error: "Book not found" });
    res.json(book);
  });

  router.post("/", async (req, res) => {
    const parsed = bookInputSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    res.status(201).json(await books.create(parsed.data));
  });

  router.put("/:id", async (req, res) => {
    const parsed = bookInputSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    const book = await books.update(Number(req.params.id), parsed.data);
    if (!book) return res.status(404).json({ error: "Book not found" });
    res.json(book);
  });

  router.delete("/:id", async (req, res) => {
    const ok = await books.remove(Number(req.params.id));
    if (!ok) return res.status(404).json({ error: "Book not found" });
    res.status(204).end();
  });

  return router;
}

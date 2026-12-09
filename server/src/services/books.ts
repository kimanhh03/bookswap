import { Knex } from "knex";

export type Condition = "new" | "good" | "worn";
export type BookStatus = "available" | "lent";

export interface Book {
  id: number;
  title: string;
  author: string | null;
  courseCode: string | null;
  condition: Condition;
  status: BookStatus;
  ownerId: number | null;
  ownerName?: string | null;
  createdAt: string;
}

export interface BookInput {
  title: string;
  author?: string | null;
  courseCode?: string | null;
  condition: Condition;
}

interface BookRow {
  id: number;
  title: string;
  author: string | null;
  course_code: string | null;
  condition: Condition;
  status: BookStatus;
  owner_id: number | null;
  owner_name?: string | null;
  created_at: string | Date;
}

/** SQLite returns "YYYY-MM-DD HH:MM:SS" in UTC without a zone; mark it as UTC before parsing. */
export function parseDbDate(value: string | Date): string {
  if (value instanceof Date) return value.toISOString();
  const iso = /[zZ]|[+-]\d\d:?\d\d$/.test(value) ? value : value.replace(" ", "T") + "Z";
  return new Date(iso).toISOString();
}

function toBook(r: BookRow): Book {
  return {
    id: r.id,
    title: r.title,
    author: r.author,
    courseCode: r.course_code,
    condition: r.condition,
    status: r.status,
    ownerId: r.owner_id,
    ownerName: r.owner_name ?? null,
    createdAt: parseDbDate(r.created_at),
  };
}

export function bookService(db: Knex) {
  const withOwner = () =>
    db<BookRow>("books")
      .leftJoin("users", "users.id", "books.owner_id")
      .select("books.*", "users.name as owner_name");

  return {
    /** Search by title, author or course code (case-insensitive). Lent books only when includeLent. */
    async search(opts: { q?: string; includeLent?: boolean } = {}): Promise<Book[]> {
      const query = withOwner().orderBy("books.id", "desc").limit(100);
      if (!opts.includeLent) query.where("books.status", "available");
      const q = opts.q?.trim().toLowerCase();
      if (q) {
        // Escape LIKE wildcards so "%" or "_" typed by the user match literally.
        const like = `%${q.replace(/[\\%_]/g, (c) => "\\" + c)}%`;
        query.where((w) =>
          w
            .whereRaw("lower(books.title) like ? escape '\\'", [like])
            .orWhereRaw("lower(books.author) like ? escape '\\'", [like])
            .orWhereRaw("lower(books.course_code) like ? escape '\\'", [like]),
        );
      }
      const rows = await query;
      return rows.map(toBook);
    },
    async listByOwner(ownerId: number): Promise<Book[]> {
      const rows = await withOwner().where("books.owner_id", ownerId).orderBy("books.id", "desc");
      return rows.map(toBook);
    },
    async get(id: number): Promise<Book | null> {
      const row = await withOwner().where("books.id", id).first();
      return row ? toBook(row) : null;
    },
    async create(ownerId: number, input: BookInput): Promise<Book> {
      const [row] = await db<BookRow>("books")
        .insert({
          owner_id: ownerId,
          title: input.title,
          author: input.author ?? null,
          course_code: input.courseCode ?? null,
          condition: input.condition,
        })
        .returning("*");
      return (await this.get((row as BookRow).id))!;
    },
    async update(id: number, input: BookInput): Promise<Book | null> {
      const count = await db<BookRow>("books")
        .where({ id })
        .update({
          title: input.title,
          author: input.author ?? null,
          course_code: input.courseCode ?? null,
          condition: input.condition,
        });
      return count ? this.get(id) : null;
    },
    async remove(id: number): Promise<boolean> {
      const count = await db("books").where({ id }).del();
      return count > 0;
    },
  };
}

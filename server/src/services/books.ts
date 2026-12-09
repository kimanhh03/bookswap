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
  created_at: string | Date;
}

function toBook(r: BookRow): Book {
  return {
    id: r.id,
    title: r.title,
    author: r.author,
    courseCode: r.course_code,
    condition: r.condition,
    status: r.status,
    createdAt: new Date(r.created_at).toISOString(),
  };
}

export function bookService(db: Knex) {
  return {
    async list(): Promise<Book[]> {
      const rows = await db<BookRow>("books").select("*").orderBy("id", "desc");
      return rows.map(toBook);
    },
    async get(id: number): Promise<Book | null> {
      const row = await db<BookRow>("books").where({ id }).first();
      return row ? toBook(row) : null;
    },
    async create(input: BookInput): Promise<Book> {
      const [row] = await db<BookRow>("books")
        .insert({
          title: input.title,
          author: input.author ?? null,
          course_code: input.courseCode ?? null,
          condition: input.condition,
        })
        .returning("*");
      return toBook(row as BookRow);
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

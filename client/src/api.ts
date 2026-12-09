export type Condition = "new" | "good" | "worn";

export interface Book {
  id: number;
  title: string;
  author: string | null;
  courseCode: string | null;
  condition: Condition;
  status: "available" | "lent";
  createdAt: string;
}

export interface BookInput {
  title: string;
  author?: string;
  courseCode?: string;
  condition: Condition;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status})`);
  return body as T;
}

export const api = {
  listBooks: () => request<Book[]>("/books"),
  createBook: (input: BookInput) => request<Book>("/books", { method: "POST", body: JSON.stringify(input) }),
  updateBook: (id: number, input: BookInput) =>
    request<Book>(`/books/${id}`, { method: "PUT", body: JSON.stringify(input) }),
  deleteBook: (id: number) => request<void>(`/books/${id}`, { method: "DELETE" }),
};

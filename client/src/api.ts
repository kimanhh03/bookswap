export type Condition = "new" | "good" | "worn";

export interface Book {
  id: number;
  title: string;
  author: string | null;
  courseCode: string | null;
  condition: Condition;
  status: "available" | "lent";
  ownerId: number | null;
  ownerName: string | null;
  createdAt: string;
}

export interface BookInput {
  title: string;
  author?: string;
  courseCode?: string;
  condition: Condition;
}

export interface User {
  id: number;
  email: string;
  name: string;
}

export type RequestStatus = "pending" | "accepted" | "declined" | "returned";

export interface BorrowRequest {
  id: number;
  bookId: number;
  requesterId: number;
  message: string;
  status: RequestStatus;
  createdAt: string;
  bookTitle?: string;
  requesterName?: string;
  ownerName?: string;
}

export type RequestAction = "accept" | "decline" | "return";

const TOKEN_KEY = "bookswap.token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

// Production: the API runs on another host (Render), set at build time on Vercel.
// Local dev: empty → same origin, Vite proxies /api to localhost:3000.
const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = tokenStore.get();
  const res = await fetch(`${API_BASE}/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error ?? `Request failed (${res.status})`, res.status);
  return body as T;
}

interface AuthResponse {
  user: User;
  token: string;
}

export const api = {
  signup: (email: string, name: string, password: string) =>
    request<AuthResponse>("/auth/signup", { method: "POST", body: JSON.stringify({ email, name, password }) }),
  login: (email: string, password: string) =>
    request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  me: () => request<{ user: User }>("/auth/me"),

  searchBooks: (q: string, includeLent: boolean) =>
    request<Book[]>(`/books?${new URLSearchParams({ q, includeLent: String(includeLent) })}`),
  myBooks: () => request<Book[]>("/books/mine"),
  createBook: (input: BookInput) => request<Book>("/books", { method: "POST", body: JSON.stringify(input) }),
  updateBook: (id: number, input: BookInput) =>
    request<Book>(`/books/${id}`, { method: "PUT", body: JSON.stringify(input) }),
  deleteBook: (id: number) => request<void>(`/books/${id}`, { method: "DELETE" }),

  requestBook: (bookId: number, message: string) =>
    request<BorrowRequest>(`/books/${bookId}/requests`, { method: "POST", body: JSON.stringify({ message }) }),
  incomingRequests: () => request<BorrowRequest[]>("/requests/incoming"),
  sentRequests: () => request<BorrowRequest[]>("/requests/sent"),
  answerRequest: (id: number, action: RequestAction) =>
    request<BorrowRequest>(`/requests/${id}/${action}`, { method: "POST" }),
};

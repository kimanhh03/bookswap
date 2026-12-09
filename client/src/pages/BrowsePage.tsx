import { FormEvent, useEffect, useState } from "react";
import { api, Book } from "../api";
import { useAuth } from "../auth-context";
import { RequestForm } from "../components/RequestForm";

const CONDITION_LABEL: Record<Book["condition"], string> = { new: "Like new", good: "Good", worn: "Worn" };

export function BrowsePage() {
  const [q, setQ] = useState("");
  const [includeLent, setIncludeLent] = useState(false);
  const [books, setBooks] = useState<Book[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [requesting, setRequesting] = useState<number | null>(null);
  const { user } = useAuth();

  async function search(query = q, lent = includeLent) {
    try {
      setError(null);
      setBooks(await api.searchBooks(query, lent));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    search("", false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    search();
  }

  return (
    <section aria-labelledby="browse-heading">
      <h1 id="browse-heading">Find a book</h1>
      <form onSubmit={onSubmit} className="search" role="search">
        <label className="grow">
          Search by title, author or course code
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. CSD201" />
        </label>
        <label className="inline">
          <input
            type="checkbox"
            checked={includeLent}
            onChange={(e) => {
              setIncludeLent(e.target.checked);
              search(q, e.target.checked);
            }}
          />
          Show lent books
        </label>
        <button type="submit">Search</button>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
      {books && books.length === 0 && <p>No books found</p>}
      {books && books.length > 0 && (
        <p className="result-count" aria-live="polite">
          <small>{books.length} {books.length === 1 ? "book" : "books"}</small>
        </p>
      )}
      <ul className="book-grid" aria-label="Search results">
        {books?.map((b) => (
          <li key={b.id} className="book-card">
            <div className="meta">
              {b.courseCode && <span className="chip">{b.courseCode}</span>}
              <span className={`badge ${b.status}`}>{b.status}</span>
            </div>
            <h2 className="card-title">{b.title}</h2>
            <small>
              {b.author ? `${b.author} · ` : ""}
              {CONDITION_LABEL[b.condition]} · lent by {b.ownerName ?? "?"}
            </small>
            <div className="actions">
              {user && user.id !== b.ownerId && b.status === "available" && requesting !== b.id && (
                <button className="primary" onClick={() => setRequesting(b.id)} aria-label={`Request ${b.title}`}>
                  Request
                </button>
              )}
              {!user && b.status === "available" && <small>Sign in to request this book</small>}
              {requesting === b.id && <RequestForm book={b} onDone={() => setRequesting(null)} />}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

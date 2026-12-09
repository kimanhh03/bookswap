import { FormEvent, useEffect, useState } from "react";
import { api, Book } from "../api";

export function BrowsePage() {
  const [q, setQ] = useState("");
  const [includeLent, setIncludeLent] = useState(false);
  const [books, setBooks] = useState<Book[] | null>(null);
  const [error, setError] = useState<string | null>(null);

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
    <section>
      <h2>Find a book</h2>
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
      <ul className="book-list" aria-label="Search results">
        {books?.map((b) => (
          <li key={b.id}>
            <div>
              <strong>{b.title}</strong>
              <small>
                {[b.author, b.courseCode, b.condition].filter(Boolean).join(" · ")} — lent by {b.ownerName ?? "?"}
              </small>
            </div>
            <span className={`badge ${b.status}`}>{b.status}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

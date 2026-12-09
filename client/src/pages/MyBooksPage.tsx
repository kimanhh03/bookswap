import { useEffect, useState } from "react";
import { api, Book, BookInput } from "../api";
import { BookForm } from "../components/BookForm";

export function MyBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [editing, setEditing] = useState<Book | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    try {
      setBooks(await api.myBooks());
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function save(input: BookInput) {
    if (editing) await api.updateBook(editing.id, input);
    else await api.createBook(input);
    setEditing(null);
    await refresh();
  }

  async function remove(book: Book) {
    if (!confirm(`Delete "${book.title}"?`)) return;
    try {
      setError(null);
      await api.deleteBook(book.id);
      await refresh();
    } catch (err) {
      setError((err as Error).message); // e.g. 409 "This book is lent – …"
    }
  }

  return (
    <>
    <h1>My books</h1>
    <div className="layout">
      <BookForm editing={editing} onSubmit={save} onCancel={() => setEditing(null)} />
      <section aria-labelledby="my-list-heading">
        <h2 id="my-list-heading">Listed books ({books.length})</h2>
        {error && <p role="alert" className="error">{error}</p>}
        {books.length === 0 && <p>You have not listed any books yet.</p>}
        <ul className="book-list">
          {books.map((b) => (
            <li key={b.id}>
              <div>
                <strong>{b.title}</strong>
                <small>
                  {[b.author, b.courseCode, b.condition, b.status].filter(Boolean).join(" · ")}
                </small>
              </div>
              <div className="row">
                <button onClick={() => setEditing(b)} aria-label={`Edit ${b.title}`}>Edit</button>
                <button onClick={() => remove(b)} aria-label={`Delete ${b.title}`}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
    </>
  );
}

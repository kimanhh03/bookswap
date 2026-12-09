import { useEffect, useState } from "react";
import { api, Book, BookInput } from "../api";
import { BookForm } from "../components/BookForm";

export function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [editing, setEditing] = useState<Book | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    try {
      setBooks(await api.listBooks());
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
    await api.deleteBook(book.id);
    await refresh();
  }

  return (
    <div className="layout">
      <BookForm editing={editing} onSubmit={save} onCancel={() => setEditing(null)} />
      <section>
        <h2>Books</h2>
        {error && <p role="alert" className="error">{error}</p>}
        {books.length === 0 && <p>No books yet.</p>}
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
                <button onClick={() => setEditing(b)}>Edit</button>
                <button onClick={() => remove(b)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

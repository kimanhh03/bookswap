import { FormEvent, useEffect, useState } from "react";
import { Book, BookInput, Condition } from "../api";

interface Props {
  editing: Book | null;
  onSubmit: (input: BookInput) => Promise<void>;
  onCancel: () => void;
}

const empty: BookInput = { title: "", author: "", courseCode: "", condition: "good" };

export function BookForm({ editing, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState<BookInput>(empty);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(
      editing
        ? {
            title: editing.title,
            author: editing.author ?? "",
            courseCode: editing.courseCode ?? "",
            condition: editing.condition,
          }
        : empty,
    );
    setError(null);
  }, [editing]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return setError("Title is required");
    try {
      await onSubmit(form);
      setForm(empty);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="book-form card">
      <h2>{editing ? "Edit book" : "Add a book"}</h2>
      <label>
        Title
        <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
      </label>
      <label>
        Author
        <input value={form.author} onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))} />
      </label>
      <label>
        Course code
        <input value={form.courseCode} onChange={(e) => setForm((f) => ({ ...f, courseCode: e.target.value }))} />
      </label>
      <label>
        Condition
        <select
          value={form.condition}
          onChange={(e) => setForm((f) => ({ ...f, condition: e.target.value as Condition }))}
        >
          <option value="new">New</option>
          <option value="good">Good</option>
          <option value="worn">Worn</option>
        </select>
      </label>
      {error && <p role="alert" className="error">{error}</p>}
      <div className="row">
        <button type="submit">Save</button>
        {editing && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

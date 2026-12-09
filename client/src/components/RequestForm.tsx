import { FormEvent, useState } from "react";
import { api, Book } from "../api";

interface Props {
  book: Book;
  onDone: () => void;
}

export const MAX_MESSAGE = 300;

/** Message box + Send button for US-04. Shows the server's error (own book, duplicate, not available). */
export function RequestForm({ book, onDone }: Props) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (message.length > MAX_MESSAGE) return setError(`Message must be at most ${MAX_MESSAGE} characters`);
    try {
      await api.requestBook(book.id, message);
      setSent(true);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  if (sent) {
    return (
      <p role="status">
        Request sent to {book.ownerName}. <button className="link" onClick={onDone}>Close</button>
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="request-form" aria-label={`Request ${book.title}`}>
      <label>
        Message to the owner
        <textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} />
      </label>
      <small>{message.length}/{MAX_MESSAGE}</small>
      {error && <p role="alert" className="error">{error}</p>}
      <div className="row">
        <button type="submit">Send request</button>
        <button type="button" onClick={onDone}>Cancel</button>
      </div>
    </form>
  );
}

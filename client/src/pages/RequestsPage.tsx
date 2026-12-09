import { useEffect, useState } from "react";
import { api, BorrowRequest, RequestAction } from "../api";

const ACTIONS: Record<BorrowRequest["status"], { action: RequestAction; label: string }[]> = {
  pending: [
    { action: "accept", label: "Accept" },
    { action: "decline", label: "Decline" },
  ],
  accepted: [{ action: "return", label: "Mark returned" }],
  declined: [],
  returned: [],
};

export function RequestsPage() {
  const [incoming, setIncoming] = useState<BorrowRequest[]>([]);
  const [sent, setSent] = useState<BorrowRequest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  async function refresh() {
    try {
      const [inc, snt] = await Promise.all([api.incomingRequests(), api.sentRequests()]);
      setIncoming(inc);
      setSent(snt);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function answer(id: number, action: RequestAction) {
    if (busyId !== null) return; // ignore double clicks while a request is in flight
    setBusyId(id);
    try {
      setError(null);
      await api.answerRequest(id, action);
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="stack-lg">
      <h1>Requests</h1>
      {error && <p role="alert" className="error">{error}</p>}
      <section aria-labelledby="incoming-heading">
        <h2 id="incoming-heading">Requests for my books</h2>
        {incoming.length === 0 && <p>No requests yet.</p>}
        <ul className="book-list">
          {incoming.map((r) => (
            <li key={r.id}>
              <div>
                <strong>{r.bookTitle}</strong>
                <small>
                  from {r.requesterName}
                  {r.message && <> — “{r.message}”</>}
                </small>
              </div>
              <div className="row">
                <span className={`badge ${r.status}`}>{r.status}</span>
                {ACTIONS[r.status].map((a) => (
                  <button key={a.action} disabled={busyId === r.id} onClick={() => answer(r.id, a.action)} aria-label={`${a.label} ${r.requesterName}'s request for ${r.bookTitle}`}>
                    {a.label}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="sent-heading">
        <h2 id="sent-heading">My requests</h2>
        {sent.length === 0 && <p>You have not requested any books.</p>}
        <ul className="book-list">
          {sent.map((r) => (
            <li key={r.id}>
              <div>
                <strong>{r.bookTitle}</strong>
                <small>owner: {r.ownerName}</small>
              </div>
              <span className={`badge ${r.status}`}>{r.status}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

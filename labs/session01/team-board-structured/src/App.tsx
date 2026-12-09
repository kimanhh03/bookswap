import { FormEvent, useEffect, useState } from "react";
import { loadTasks, saveTasks, validateTitle, MAX_TITLE, Status, Task } from "./storage";

const COLUMNS: { status: Status; label: string }[] = [
  { status: "todo", label: "To do" },
  { status: "doing", label: "Doing" },
  { status: "done", label: "Done" },
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => saveTasks(tasks), [tasks]);

  function addTask(e: FormEvent) {
    e.preventDefault();
    const err = validateTitle(title);
    if (err) return setError(err);
    setTasks((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        title: title.trim(),
        assignee: assignee.trim() || undefined,
        status: "todo",
        createdAt: new Date().toISOString(),
      },
    ]);
    setTitle("");
    setAssignee("");
    setError(null);
  }

  function move(id: string, status: Status) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  }

  return (
    <main>
      <h1>Team Board</h1>
      <form onSubmit={addTask} noValidate>
        <label>
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={MAX_TITLE + 20} />
        </label>
        <label>
          Assignee
          <input value={assignee} onChange={(e) => setAssignee(e.target.value)} />
        </label>
        <button type="submit">Add task</button>
        {error && <p role="alert" className="error">{error}</p>}
      </form>
      <div className="board">
        {COLUMNS.map((col) => (
          <section key={col.status} aria-label={col.label} className="column">
            <h2>{col.label}</h2>
            {tasks
              .filter((t) => t.status === col.status)
              .map((t) => (
                <article key={t.id} className="card">
                  <strong>{t.title}</strong>
                  <small>
                    {t.assignee ?? "Unassigned"} · {new Date(t.createdAt).toLocaleDateString()}
                  </small>
                  <div className="actions">
                    {COLUMNS.filter((c) => c.status !== t.status).map((c) => (
                      <button key={c.status} onClick={() => move(t.id, c.status)}>
                        → {c.label}
                      </button>
                    ))}
                  </div>
                </article>
              ))}
          </section>
        ))}
      </div>
    </main>
  );
}

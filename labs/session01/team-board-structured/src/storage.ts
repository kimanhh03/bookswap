export type Status = "todo" | "doing" | "done";

export interface Task {
  id: string;
  title: string;
  assignee?: string;
  status: Status;
  createdAt: string; // ISO date
}

export const MAX_TITLE = 80;
const KEY = "team-board.tasks.v1";

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Task[]) : [];
  } catch {
    // Corrupted data in localStorage: start empty instead of crashing.
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  localStorage.setItem(KEY, JSON.stringify(tasks));
}

/** Returns an error message, or null when the title is valid. */
export function validateTitle(title: string): string | null {
  const t = title.trim();
  if (t.length === 0) return "Title is required";
  if (t.length > MAX_TITLE) return `Title must be at most ${MAX_TITLE} characters`;
  return null;
}

export const STATUS = {
  todo: { label: "To do", color: "var(--muted-foreground)" },
  in_progress: { label: "In progress", color: "var(--chart-3)" },
  review: { label: "In review", color: "var(--chart-2)" },
  done: { label: "Done", color: "var(--chart-1)" },
}

export const PRIORITY = {
  low: { label: "Low", color: "var(--muted-foreground)" },
  medium: { label: "Medium", color: "var(--chart-2)" },
  high: { label: "High", color: "var(--chart-4)" },
}

export const SORTS = {
  "createdAt:desc": "Newest first",
  "createdAt:asc": "Oldest first",
  "dueDate:asc": "Due date",
  "title:asc": "Title A–Z",
}

export const today = () => new Date().toISOString().slice(0, 10)

export const isOverdue = (task) => Boolean(task.dueDate) && task.status !== "done" && task.dueDate < today()

export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"

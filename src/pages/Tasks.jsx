import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Pencil, Plus, RotateCw, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import TaskDialog from "@/components/TaskDialog"
import Dot from "@/components/Dot"
import { taskApi } from "@/lib/tasks"
import { getErrorMessage } from "@/lib/api"
import { PRIORITY, SORTS, STATUS, formatDate, isOverdue } from "@/lib/constants"
import useDebounce from "@/hooks/useDebounce"
import useHotkey from "@/hooks/useHotkey"

const PAGE_SIZE = 8

function Filter({ label, value, onChange, options, all }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="w-full sm:w-40">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {all && <SelectItem value="all">{all}</SelectItem>}
        {Object.entries(options).map(([key, opt]) => (
          <SelectItem key={key} value={key}>{typeof opt === "string" ? opt : opt.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export default function Tasks() {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("all")
  const [priority, setPriority] = useState("all")
  const [sort, setSort] = useState("createdAt:desc")
  const [page, setPage] = useState(1)
  const [result, setResult] = useState({ data: [], total: 0 })
  const [phase, setPhase] = useState("loading")
  const [error, setError] = useState("")
  const [dialog, setDialog] = useState({ open: false, task: null })
  const [toDelete, setToDelete] = useState(null)
  const searchRef = useRef(null)
  const q = useDebounce(query.trim(), 300)

  const load = useCallback(async () => {
    setPhase("loading")
    const [field, order] = sort.split(":")
    try {
      setResult(await taskApi.list({ page, limit: PAGE_SIZE, q, status, priority, sort: field, order }))
      setPhase("ready")
    } catch (err) {
      setError(getErrorMessage(err))
      setPhase("error")
    }
  }, [page, q, status, priority, sort])

  useEffect(() => {
    load()
  }, [load])

  const resetting = (setter) => (value) => {
    setter(value)
    setPage(1)
  }

  const openNew = useCallback(() => setDialog({ open: true, task: null }), [])
  const focusSearch = useCallback(() => searchRef.current?.focus(), [])
  useHotkey("n", openNew)
  useHotkey("/", focusSearch)

  const confirmDelete = async () => {
    try {
      await taskApi.remove(toDelete.id)
      toast.success("Task deleted")
      if (result.data.length === 1 && page > 1) setPage((p) => p - 1)
      else load()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setToDelete(null)
    }
  }

  const pages = Math.max(1, Math.ceil(result.total / PAGE_SIZE))
  const from = result.total ? (page - 1) * PAGE_SIZE + 1 : 0
  const to = Math.min(page * PAGE_SIZE, result.total)

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Tasks</h1>
          <p className="mt-1 text-muted-foreground">Everything your team is working on, in one list.</p>
        </div>
        <Button onClick={openNew}>
          <Plus aria-hidden="true" /> New task
          <kbd className="ml-1 hidden rounded border border-primary-foreground/30 px-1.5 text-xs sm:inline">N</kbd>
        </Button>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            ref={searchRef}
            type="search"
            aria-label="Search tasks"
            placeholder="Search by title, assignee… ( / )"
            value={query}
            onChange={(e) => resetting(setQuery)(e.target.value)}
            className="pl-9"
          />
        </div>
        <Filter label="Filter by status" value={status} onChange={resetting(setStatus)} options={STATUS} all="All statuses" />
        <Filter label="Filter by priority" value={priority} onChange={resetting(setPriority)} options={PRIORITY} all="All priorities" />
        <Filter label="Sort tasks" value={sort} onChange={resetting(setSort)} options={SORTS} />
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border bg-card">
        {phase === "error" ? (
          <div role="alert" className="grid place-items-center gap-3 px-6 py-16 text-center">
            <p className="font-medium">Tasks didn't load</p>
            <p className="max-w-md text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={load}><RotateCw aria-hidden="true" /> Try again</Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <caption className="sr-only">Tasks, page {page} of {pages}</caption>
              <thead className="border-b bg-muted/50 text-sm text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Task</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 font-medium">Priority</th>
                  <th scope="col" className="px-4 py-3 font-medium">Assignee</th>
                  <th scope="col" className="px-4 py-3 font-medium">Due</th>
                  <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody aria-busy={phase === "loading"} className="divide-y">
                {phase === "loading" &&
                  Array.from({ length: 5 }, (_, i) => (
                    <tr key={i}>
                      <td colSpan={6} className="px-4 py-4"><Skeleton className="h-5 w-full" /></td>
                    </tr>
                  ))}
                {phase === "ready" && result.data.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <p className="font-medium">{q || status !== "all" || priority !== "all" ? "No tasks match these filters" : "No tasks yet"}</p>
                      <p className="mt-1 text-sm text-muted-foreground">Clear a filter or add a task to get things moving.</p>
                    </td>
                  </tr>
                )}
                {phase === "ready" &&
                  result.data.map((t) => (
                    <tr key={t.id} className="hover:bg-muted/40">
                      <td className="max-w-xs px-4 py-3">
                        <p className="truncate font-medium">{t.title}</p>
                        {t.description && <p className="truncate text-sm text-muted-foreground">{t.description}</p>}
                      </td>
                      <td className="px-4 py-3"><Dot color={STATUS[t.status]?.color} label={STATUS[t.status]?.label} /></td>
                      <td className="px-4 py-3"><Dot color={PRIORITY[t.priority]?.color} label={PRIORITY[t.priority]?.label} /></td>
                      <td className="px-4 py-3 text-sm">{t.assignee || <span className="text-muted-foreground">Unassigned</span>}</td>
                      <td className={`px-4 py-3 text-sm ${isOverdue(t) ? "font-medium text-destructive" : ""}`}>
                        {formatDate(t.dueDate)}
                        {isOverdue(t) && <span className="sr-only"> (overdue)</span>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => setDialog({ open: true, task: t })} aria-label={`Edit ${t.title}`}>
                            <Pencil />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setToDelete(t)} aria-label={`Delete ${t.title}`} className="hover:text-destructive">
                            <Trash2 />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <nav aria-label="Pagination" className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
        <p aria-live="polite">{phase === "ready" && `Showing ${from}–${to} of ${result.total}`}</p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" disabled={page === 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page">
            <ChevronLeft />
          </Button>
          <span>Page {page} of {pages}</span>
          <Button variant="outline" size="icon" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page">
            <ChevronRight />
          </Button>
        </div>
      </nav>

      <TaskDialog open={dialog.open} task={dialog.task} onOpenChange={(open) => setDialog((d) => ({ ...d, open }))} onSaved={load} />

      <AlertDialog open={Boolean(toDelete)} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this task?</AlertDialogTitle>
            <AlertDialogDescription>"{toDelete?.title}" will be removed for everyone. This can't be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep task</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-white hover:bg-destructive/90">Delete task</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

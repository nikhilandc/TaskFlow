import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Field from "./Field"
import { taskApi } from "@/lib/tasks"
import { getErrorMessage } from "@/lib/api"
import { PRIORITY, STATUS, today } from "@/lib/constants"

const blank = { title: "", description: "", status: "todo", priority: "medium", dueDate: "", assignee: "" }

function Choice({ id, label, value, onChange, options }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(options).map(([key, opt]) => (
            <SelectItem key={key} value={key}>{opt.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export default function TaskDialog({ open, onOpenChange, task, onSaved }) {
  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(task ? { ...blank, ...task } : blank)
      setErrors({})
    }
  }, [open, task])

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value?.target ? value.target.value : value }))

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (form.title.trim().length < 3) next.title = "Title needs at least 3 characters."
    if (!task && form.dueDate && form.dueDate < today()) next.dueDate = "Pick today or a later date."
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) return document.getElementById(`task-${first}`)?.focus()

    setSaving(true)
    try {
      const payload = { ...form, title: form.title.trim(), description: form.description.trim() }
      if (task) {
        await taskApi.update(task.id, payload)
        toast.success("Task updated")
      } else {
        await taskApi.create({ ...payload, createdAt: new Date().toISOString() })
        toast.success("Task created")
      }
      onSaved()
      onOpenChange(false)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{task ? "Edit task" : "New task"}</DialogTitle>
          <DialogDescription>{task ? "Changes save for everyone on the project." : "Add the details your team needs to get started."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="grid gap-4">
          <Field id="task-title" label="Title" value={form.title} onChange={set("title")} error={errors.title} autoFocus />
          <Field id="task-description" label="Description" as={Textarea} rows={3} value={form.description} onChange={set("description")} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Choice id="task-status" label="Status" value={form.status} onChange={set("status")} options={STATUS} />
            <Choice id="task-priority" label="Priority" value={form.priority} onChange={set("priority")} options={PRIORITY} />
            <Field id="task-dueDate" type="date" label="Due date" value={form.dueDate} onChange={set("dueDate")} error={errors.dueDate} />
            <Field id="task-assignee" label="Assignee" placeholder="e.g. Rohan" value={form.assignee} onChange={set("assignee")} />
          </div>
          <DialogFooter className="mt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="animate-spin" aria-hidden="true" />}
              {task ? "Save changes" : "Create task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

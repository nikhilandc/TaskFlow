import { useEffect, useMemo, useState } from "react"
import { RotateCw } from "lucide-react"
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import Dot from "@/components/Dot"
import { taskApi } from "@/lib/tasks"
import { getErrorMessage } from "@/lib/api"
import { PRIORITY, STATUS, isOverdue } from "@/lib/constants"

const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  color: "var(--popover-foreground)",
}

function Panel({ title, children, className = "" }) {
  return (
    <section className={`rounded-xl border bg-card p-5 ${className}`}>
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

export default function Analytics() {
  const [tasks, setTasks] = useState([])
  const [phase, setPhase] = useState("loading")
  const [error, setError] = useState("")

  const load = async () => {
    setPhase("loading")
    try {
      setTasks(await taskApi.all())
      setPhase("ready")
    } catch (err) {
      setError(getErrorMessage(err))
      setPhase("error")
    }
  }

  useEffect(() => {
    load()
  }, [])

  const stats = useMemo(() => {
    const done = tasks.filter((t) => t.status === "done").length
    const byStatus = Object.entries(STATUS).map(([key, s]) => ({ name: s.label, value: tasks.filter((t) => t.status === key).length, color: s.color }))
    const byPriority = Object.entries(PRIORITY).map(([key, p]) => ({ name: p.label, value: tasks.filter((t) => t.priority === key).length, color: p.color }))
    const people = {}
    tasks.forEach((t) => {
      const name = t.assignee || "Unassigned"
      people[name] ??= { name, open: 0, done: 0 }
      people[name][t.status === "done" ? "done" : "open"] += 1
    })
    return {
      total: tasks.length,
      rate: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
      overdue: tasks.filter(isOverdue).length,
      byStatus,
      byPriority,
      people: Object.values(people).sort((a, b) => b.open + b.done - (a.open + a.done)),
    }
  }, [tasks])

  if (phase === "error") {
    return (
      <div role="alert" className="mx-auto grid max-w-md place-items-center gap-3 py-24 text-center">
        <p className="font-medium">Analytics didn't load</p>
        <p className="text-sm text-muted-foreground">{error}</p>
        <Button variant="outline" onClick={load}><RotateCw aria-hidden="true" /> Try again</Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-3xl font-bold">Analytics</h1>
      {phase === "loading" ? (
        <div className="mt-8 grid gap-4 lg:grid-cols-3" aria-busy="true">
          <Skeleton className="h-28 lg:col-span-3" />
          <Skeleton className="h-80 lg:col-span-2" />
          <Skeleton className="h-80" />
        </div>
      ) : (
        <>
          <p className="mt-1 max-w-2xl text-lg text-muted-foreground">
            <span className="font-semibold text-foreground">{stats.rate}%</span> of {stats.total} tasks are done
            {stats.overdue > 0 ? <>, and <span className="font-semibold text-destructive">{stats.overdue} overdue</span> need attention.</> : ". Nothing is overdue."}
          </p>

          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            <Panel title="Workload by person" className="lg:col-span-2">
              <div className="h-72" role="img" aria-label={`Bar chart of open and done tasks per person. ${stats.people.map((p) => `${p.name}: ${p.open} open, ${p.done} done`).join("; ")}`}>
                <ResponsiveContainer>
                  <BarChart data={stats.people} margin={{ left: -20 }}>
                    <CartesianGrid vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                    <Bar dataKey="open" name="Open" stackId="a" fill="var(--chart-3)" />
                    <Bar dataKey="done" name="Done" stackId="a" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>

            <Panel title="By priority">
              <div className="h-52" role="img" aria-label={`Donut chart of tasks by priority. ${stats.byPriority.map((p) => `${p.name}: ${p.value}`).join(", ")}`}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={stats.byPriority} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3} stroke="none">
                      {stats.byPriority.map((p) => <Cell key={p.name} fill={p.color} />)}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-2 space-y-1.5">
                {stats.byPriority.map((p) => (
                  <li key={p.name} className="flex justify-between"><Dot color={p.color} label={p.name} /><span className="text-sm tabular-nums">{p.value}</span></li>
                ))}
              </ul>
            </Panel>

            <Panel title="Pipeline" className="lg:col-span-3">
              <div className="flex h-3 overflow-hidden rounded-full bg-muted" role="img" aria-label={stats.byStatus.map((s) => `${s.name}: ${s.value}`).join(", ")}>
                {stats.byStatus.map((s) => s.value > 0 && <div key={s.name} style={{ width: `${(s.value / stats.total) * 100}%`, background: s.color }} />)}
              </div>
              <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
                {stats.byStatus.map((s) => (
                  <li key={s.name} className="flex items-center gap-2"><Dot color={s.color} label={s.name} /><span className="text-sm font-semibold tabular-nums">{s.value}</span></li>
                ))}
              </ul>
            </Panel>
          </div>
        </>
      )}
    </div>
  )
}

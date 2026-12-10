import Logo from "./Logo"

const preview = [
  { title: "Draft Q3 roadmap", tag: "In review" },
  { title: "Fix invoice rounding bug", tag: "In progress" },
  { title: "Onboard Priya to design system", tag: "To do" },
]

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <aside className="hidden flex-col justify-between bg-rail p-10 text-rail-foreground lg:flex">
        <Logo className="text-white" />
        <div className="max-w-sm">
          <p className="font-display text-4xl leading-tight text-white">Plan the week. Ship the work.</p>
          <ul className="mt-10 space-y-3" aria-hidden="true">
            {preview.map((t) => (
              <li key={t.title} className="flex items-center justify-between rounded-lg bg-white/5 px-4 py-3">
                <span className="text-sm text-white/90">{t.title}</span>
                <span className="text-xs text-white/50">{t.tag}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-white/40">Built for small teams who'd rather work than manage work.</p>
      </aside>
      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Logo className="mb-10 lg:hidden" />
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}

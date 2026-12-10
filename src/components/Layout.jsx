import { NavLink, Outlet } from "react-router-dom"
import { BarChart3, ListChecks, LogOut, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import Logo from "./Logo"
import { useAuth } from "@/context/AuthContext"
import { useTheme } from "@/context/ThemeContext"
import { cn } from "@/lib/utils"

const links = [
  { to: "/", label: "Tasks", icon: ListChecks, end: true },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
]

function NavItems({ compact }) {
  return links.map(({ to, label, icon: Icon, end }) => (
    <NavLink
      key={to}
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
          compact
            ? isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground"
            : isActive ? "bg-white/10 text-white" : "text-rail-foreground hover:bg-white/5 hover:text-white"
        )
      }
    >
      <Icon className="size-4" aria-hidden="true" />
      {label}
    </NavLink>
  ))
}

export default function Layout() {
  const { user, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const initials = user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[240px_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-dvh flex-col bg-rail p-4 md:flex">
        <Logo className="px-3 py-2 text-white" />
        <nav aria-label="Main" className="mt-8 grid gap-1">
          <NavItems />
        </nav>
        <div className="mt-auto flex items-center gap-3 rounded-lg bg-white/5 p-3">
          <span className="grid size-9 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{initials}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{user.name}</p>
            <p className="truncate text-xs text-rail-foreground">{user.email}</p>
          </div>
          <button onClick={logout} className="rounded-md p-1.5 text-rail-foreground hover:bg-white/10 hover:text-white" aria-label="Log out">
            <LogOut className="size-4" />
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-2 border-b bg-background/90 px-4 py-3 backdrop-blur md:justify-end md:px-8">
          <Logo className="md:hidden" />
          <nav aria-label="Main" className="ml-auto flex gap-1 md:hidden">
            <NavItems compact />
          </nav>
          <Button variant="ghost" size="icon" onClick={toggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
            {theme === "dark" ? <Sun /> : <Moon />}
          </Button>
          <Button variant="ghost" size="icon" onClick={logout} aria-label="Log out" className="md:hidden">
            <LogOut />
          </Button>
        </header>
        <main id="main" tabIndex={-1} className="flex-1 px-4 py-8 outline-none md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

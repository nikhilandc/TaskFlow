import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import AuthShell from "@/components/AuthShell"
import Field from "@/components/Field"
import { useAuth } from "@/context/AuthContext"
import { getErrorMessage } from "@/lib/api"

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: "demo@taskflow.dev", password: "demo1234" })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState("")
  const [loading, setLoading] = useState(false)

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address."
    if (!form.password) next.password = "Enter your password."
    setErrors(next)
    if (Object.keys(next).length) return
    setLoading(true)
    setFormError("")
    try {
      await login(form.email, form.password)
      navigate(location.state?.from || "/", { replace: true })
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Log in to pick up where your team left off.">
      <form onSubmit={submit} noValidate className="grid gap-5">
        {formError && (
          <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {formError}
          </p>
        )}
        <Field id="email" name="email" type="email" label="Email" autoComplete="email" value={form.email} onChange={update} error={errors.email} />
        <Field id="password" name="password" type="password" label="Password" autoComplete="current-password" value={form.password} onChange={update} error={errors.password} />
        <Button type="submit" disabled={loading} className="mt-2">
          {loading && <Loader2 className="animate-spin" aria-hidden="true" />}
          {loading ? "Logging in" : "Log in"}
        </Button>
        <p className="text-sm text-muted-foreground">
          New here?{" "}
          <Link to="/signup" className="font-medium text-primary underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}

import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import AuthShell from "@/components/AuthShell"
import Field from "@/components/Field"
import { useAuth } from "@/context/AuthContext"
import { getErrorMessage } from "@/lib/api"

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: "", email: "", password: "" })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState("")
  const [loading, setLoading] = useState(false)

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (form.name.trim().length < 2) next.name = "Enter your full name."
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address."
    if (form.password.length < 8) next.password = "Use at least 8 characters."
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) return document.getElementById(first)?.focus()
    setLoading(true)
    setFormError("")
    try {
      await signup({ ...form, name: form.name.trim() })
      navigate("/", { replace: true })
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Create your workspace" subtitle="It takes less than a minute.">
      <form onSubmit={submit} noValidate className="grid gap-5">
        {formError && (
          <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {formError}
          </p>
        )}
        <Field id="name" name="name" label="Full name" autoComplete="name" value={form.name} onChange={update} error={errors.name} />
        <Field id="email" name="email" type="email" label="Work email" autoComplete="email" value={form.email} onChange={update} error={errors.email} />
        <Field id="password" name="password" type="password" label="Password" autoComplete="new-password" value={form.password} onChange={update} error={errors.password} />
        <Button type="submit" disabled={loading} className="mt-2">
          {loading && <Loader2 className="animate-spin" aria-hidden="true" />}
          {loading ? "Creating account" : "Create account"}
        </Button>
        <p className="text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}

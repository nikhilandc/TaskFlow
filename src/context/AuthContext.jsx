import { createContext, useContext, useState } from "react"
import { api } from "@/lib/api"

const AuthContext = createContext(null)

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem("tf_user"))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser)

  const persist = ({ password, ...safe }) => {
    localStorage.setItem("tf_user", JSON.stringify(safe))
    localStorage.setItem("tf_token", btoa(`${safe.id}:${Date.now()}`))
    setUser(safe)
  }

  const login = async (email, password) => {
    const { data } = await api.get("/users", { params: { email: email.toLowerCase() } })
    const match = data[0]
    if (!match || match.password !== password) throw new Error("Email or password is incorrect.")
    persist(match)
  }

  const signup = async ({ name, email, password }) => {
    const normalized = email.toLowerCase()
    const { data } = await api.get("/users", { params: { email: normalized } })
    if (data.length) throw new Error("An account with this email already exists.")
    const { data: created } = await api.post("/users", { name, email: normalized, password })
    persist(created)
  }

  const logout = () => {
    localStorage.removeItem("tf_user")
    localStorage.removeItem("tf_token")
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, signup, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

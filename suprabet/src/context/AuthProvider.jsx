import { useState } from "react"
import { AuthContext } from "./AuthContext"
import { getAll } from "../services/api"

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  async function login(email, password) {
    const users = await getAll("users")
    const found = users.find(
      u => u.email === email.trim() && u.password === password.trim()
    )
    if (found) {
      setUser(found)
      return found.role
    }
    throw new Error("Credenciais inválidas")
  }

  function logout() {
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
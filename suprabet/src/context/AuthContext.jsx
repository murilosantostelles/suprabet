/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react"
import { getAll } from "../services/api"

const AuthContext = createContext()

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

export function useAuth() {
  return useContext(AuthContext)
}
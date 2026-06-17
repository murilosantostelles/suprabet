import { useState, useEffect } from "react"
import { AuthContext } from "./AuthContext"
import { getAll } from "../services/api"

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  // Carrega user do localStorage ao montar
  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (e) {
        localStorage.removeItem("user")
      }
    }
  }, [])

  async function login(email, password) {
    const users = await getAll("users")
    const found = users.find(
      u => u.email === email.trim() && u.password === password.trim()
    )
    if (found) {
      setUser(found)
      localStorage.setItem("user", JSON.stringify(found))
      return found.role
    }
    throw new Error("Credenciais inválidas")
  }

  function logout() {
    setUser(null)
    localStorage.removeItem("user")
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
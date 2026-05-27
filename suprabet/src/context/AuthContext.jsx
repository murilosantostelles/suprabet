import { createContext, useContext, useState } from "react"

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  async function login(email, password) {
    const res = await fetch(`http://localhost:5173/users?email=${email}&password=${password}`)
    const [found] = await res.json()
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

/* eslint-disable-next-line react-refresh/only-export-components */
export const useAuth = () => useContext(AuthContext)
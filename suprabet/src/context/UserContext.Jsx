import { createContext, useContext, useEffect, useState } from "react"
import { useAuth } from "./AuthContext"

const UserContext = createContext()

export function UserProvider({ children }) {
  const { user } = useAuth()
  const [balance, setBalance] = useState(0)

  useEffect(() => {
    if (user) setBalance(user.balance)
  }, [user])

  async function updateBalance(newBalance) {
    await fetch(`http://localhost:3000/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ balance: newBalance }),
    })
    setBalance(newBalance)
  }

  return (
    <UserContext.Provider value={{ balance, updateBalance }}>
      {children}
    </UserContext.Provider>
  )
}

export const useUser = () => useContext(UserContext)
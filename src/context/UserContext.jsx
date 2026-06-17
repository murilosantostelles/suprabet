import { createContext, useContext, useEffect, useState } from "react"
import { useAuth } from "../../hooks/useAuth"
import { patch, getById } from "../services/api"

const UserContext = createContext()

export function UserProvider({ children }) {
  const { user } = useAuth()
  const [balance, setBalance] = useState(0)

  useEffect(() => {
    if (user) setBalance(user.balance)
  }, [user])

  useEffect(() => {
    if (!user) return

    const syncBalance = async () => {
      try {
        const updatedUser = await getById("users", user.id)
        if (updatedUser) {
          setBalance(updatedUser.balance)
        }
      } catch (error) {
        console.error("Erro ao sincronizar saldo:", error)
      }
    }

    const interval = setInterval(syncBalance, 5000)

    return () => clearInterval(interval)
  }, [user])

  async function updateBalance(newBalance) {
    await patch("users", user.id, { balance: newBalance })
    setBalance(newBalance)
  }

  return (
    <UserContext.Provider value={{ balance, updateBalance }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  return useContext(UserContext)
}
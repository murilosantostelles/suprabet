import { createContext, useContext } from "react"

const UserContext = createContext()

export function UserProvider({ children }) {
  return (
    <UserContext.Provider value={{}}>
      {children}
    </UserContext.Provider>
  )
}

export const useUser = () => useContext(UserContext)
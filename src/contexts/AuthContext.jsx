import { createContext, useState, useContext } from 'react'

const AuthContext = createContext()

export function AuthContextProvider({ children }) {
  const [token, setToken] = useState(null)
  return (
    <AuthContext.Provider value={[token, setToken]}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
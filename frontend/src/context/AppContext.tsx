import { createContext, useContext, type ReactNode } from 'react'

interface AppContextValue {
  appName: string
  apiBaseUrl: string
}

const AppContext = createContext<AppContextValue | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const value: AppContextValue = {
    appName: import.meta.env.VITE_APP_NAME || 'College ERP Management System',
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8001/api/v1',
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useAppContext(): AppContextValue {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider')
  }
  return context
}

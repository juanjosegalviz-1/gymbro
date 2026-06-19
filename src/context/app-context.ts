import { createContext, useContext } from 'react'

import type { DashboardData } from '../types'

export interface AppContextValue {
  data: DashboardData | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp must be used inside AppProvider')
  return value
}

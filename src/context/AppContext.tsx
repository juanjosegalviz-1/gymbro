import { useCallback, useEffect, useMemo, useState } from 'react'
import type { PropsWithChildren } from 'react'

import { api, UnauthorizedError } from '../lib/api'
import type { DashboardData } from '../types'
import { AppContext } from './app-context'

export function AppProvider({ children }: PropsWithChildren) {
  const [needsAccess, setNeedsAccess] = useState(() => !api.hasAccessToken())
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(!needsAccess)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setError(null)
    try {
      setData(await api.bootstrap())
    } catch (cause) {
      if (cause instanceof UnauthorizedError) setNeedsAccess(true)
      setError(cause instanceof Error ? cause.message : 'No se pudo cargar GYMBRO')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (needsAccess) return
    let cancelled = false
    void api.bootstrap()
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((cause) => {
        if (!cancelled) {
          if (cause instanceof UnauthorizedError) setNeedsAccess(true)
          setError(cause instanceof Error ? cause.message : 'No se pudo cargar GYMBRO')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [needsAccess])

  const value = useMemo(() => ({ data, loading, error, refresh }), [data, error, loading, refresh])

  if (needsAccess) {
    return <AccessScreen onUnlock={(token) => {
      api.setAccessToken(token)
      setError(null)
      setLoading(true)
      setNeedsAccess(false)
    }} />
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

function AccessScreen({ onUnlock }: { onUnlock: (token: string) => void }) {
  const [token, setToken] = useState('')
  return (
    <main className="access-screen">
      <div className="access-card">
        <div className="brand">GYMBRO</div>
        <span>Acceso personal</span>
        <h1>Tu progreso es privado</h1>
        <p>Ingresa la clave de acceso para abrir tus rutinas y entrenamientos.</p>
        <form onSubmit={(event) => { event.preventDefault(); if (token.trim()) onUnlock(token) }}>
          <input type="password" value={token} onChange={(event) => setToken(event.target.value)} placeholder="Clave de acceso" autoComplete="current-password" />
          <button className="button primary" type="submit">Entrar</button>
        </form>
      </div>
    </main>
  )
}

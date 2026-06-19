import type {
  DashboardData,
  Exercise,
  ExerciseCreateInput,
  ActiveWorkout,
  ProgressSetRecord,
  RoutineCreateInput,
  WorkoutDraft,
} from '../types'

const ACCESS_KEY = 'gymbro-access-key'

export class UnauthorizedError extends Error {}

function accessToken() {
  const queryToken = new URLSearchParams(window.location.search).get('key')
  if (queryToken) {
    localStorage.setItem(ACCESS_KEY, queryToken)
    const cleanUrl = `${window.location.pathname}${window.location.hash}`
    window.history.replaceState({}, '', cleanUrl)
    return queryToken
  }
  return localStorage.getItem(ACCESS_KEY) ?? ''
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken() ? { Authorization: `Bearer ${accessToken()}` } : {}),
      ...init?.headers,
    },
  })

  const body = await response.json() as T & { error?: string }
  if (response.status === 401) throw new UnauthorizedError(body.error ?? 'Acceso no autorizado')
  if (!response.ok) throw new Error(body.error ?? 'No se pudo completar la solicitud')
  return body
}

export const api = {
  hasAccessToken: () => Boolean(accessToken()),
  setAccessToken: (token: string) => localStorage.setItem(ACCESS_KEY, token.trim()),
  bootstrap: () => request<DashboardData>('/api/bootstrap'),

  exercises: (search = '', offset = 0, limit = 48) =>
    request<{ exercises: Exercise[]; nextOffset: number }>(
      `/api/exercises?search=${encodeURIComponent(search)}&offset=${offset}&limit=${limit}`,
    ),

  createExercise: (input: ExerciseCreateInput) =>
    request<{ id: string; name: string }>('/api/exercises', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  createRoutine: (input: RoutineCreateInput) =>
    request<{ id: string; name: string }>('/api/routines', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  updateRoutine: (routineId: string, input: RoutineCreateInput) =>
    request<{ id: string; name: string; updated: true }>(`/api/routines/${encodeURIComponent(routineId)}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),

  progress: (exerciseId: string) =>
    request<{
      exercise: { id: string; name: string; image_url: string | null }
      sets: ProgressSetRecord[]
    }>(`/api/exercises/${encodeURIComponent(exerciseId)}/progress`),

  startWorkout: (routineId: string) =>
    request<ActiveWorkout & { resumed: boolean }>('/api/workouts', {
      method: 'POST',
      body: JSON.stringify({ routineId }),
    }),

  activeWorkout: () => request<{ activeWorkout: ActiveWorkout | null }>('/api/workouts/active'),

  saveWorkout: (sessionId: string, draft: WorkoutDraft, keepalive = false) =>
    request<{ saved: true; savedAt: string }>(`/api/workouts/${sessionId}`, {
      method: 'PUT',
      body: JSON.stringify({ exercises: draft.exercises }),
      keepalive,
    }),

  completeWorkout: (sessionId: string) =>
    request<{ completed: true; completedAt: string }>(`/api/workouts/${sessionId}/complete`, {
      method: 'POST',
    }),

  cancelWorkout: (sessionId: string) =>
    request<{ cancelled: true; cancelledAt: string }>(`/api/workouts/${sessionId}/cancel`, {
      method: 'POST',
    }),
}

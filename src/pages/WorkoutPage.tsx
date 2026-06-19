import { ArrowLeft, Check, ChevronDown, Clock3, Dumbbell, Plus, RotateCcw, Save, Trophy, XCircle } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { LoadingState } from '../components/LoadingState'
import { useApp } from '../context/app-context'
import { api } from '../lib/api'
import { createWorkoutDraft, formatElapsedTime, restoreWorkoutDraft, selectBlockExercise } from '../lib/workout'
import type { LoadUnit, ProgressSetRecord, WorkoutDraft, WorkoutSetDraft } from '../types'

type SyncState = 'idle' | 'saving' | 'saved' | 'error'

export function WorkoutPage() {
  const { routineId } = useParams()
  const navigate = useNavigate()
  const { data, loading, refresh } = useApp()
  const routine = data?.routines.find((candidate) => candidate.id === routineId)
  const storageKey = `gymbro-workout-${routineId ?? 'unknown'}`
  const [draft, setDraft] = useState<WorkoutDraft | null>(null)
  const [history, setHistory] = useState<Record<string, ProgressSetRecord[]>>({})
  const [syncState, setSyncState] = useState<SyncState>('idle')
  const [error, setError] = useState<string | null>(null)
  const [finishing, setFinishing] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)
  const startingRef = useRef(false)
  const initializedRoutineRef = useRef<string | null>(null)
  const latestDraftRef = useRef<WorkoutDraft | null>(null)
  const [elapsed, setElapsed] = useState('00:00:00')

  useEffect(() => {
    if (!routine || initializedRoutineRef.current === routine.id) return
    initializedRoutineRef.current = routine.id
    setDraft(null)
    let cancelled = false

    void api.activeWorkout().then(({ activeWorkout }) => {
      if (cancelled) return
      if (activeWorkout) {
        if (activeWorkout.routineId !== routine.id) {
          navigate(`/workout/${activeWorkout.routineId}`, { replace: true })
          return
        }
        setDraft(restoreWorkoutDraft(routine, activeWorkout))
        return
      }
      setDraft(createWorkoutDraft(routine))
    }).catch(() => {
      const stored = localStorage.getItem(storageKey)
      try {
        if (stored) setDraft(JSON.parse(stored) as WorkoutDraft)
        else setDraft(createWorkoutDraft(routine))
      } catch {
        localStorage.removeItem(storageKey)
        setDraft(createWorkoutDraft(routine))
      }
    })

    return () => { cancelled = true }
  }, [navigate, routine, storageKey])

  useEffect(() => {
    if (!draft || draft.sessionId || startingRef.current || !routine) return
    startingRef.current = true
    api.startWorkout(routine.id)
      .then(async (session) => {
        if (session.routineId !== routine.id) {
          navigate(`/workout/${session.routineId}`, { replace: true })
          return
        }
        setDraft(restoreWorkoutDraft(routine, session))
        await refresh()
      })
      .catch((cause) => {
        startingRef.current = false
        setError(cause instanceof Error ? cause.message : 'No se pudo iniciar el entrenamiento')
      })
  }, [draft, navigate, refresh, routine])

  useEffect(() => {
    if (!draft) return
    localStorage.setItem(storageKey, JSON.stringify(draft))
    if (!draft.sessionId) return
    const timeout = window.setTimeout(() => {
      setSyncState('saving')
      api.saveWorkout(draft.sessionId!, draft)
        .then(() => setSyncState('saved'))
        .catch(() => setSyncState('error'))
    }, 700)
    return () => window.clearTimeout(timeout)
  }, [draft, storageKey])

  useEffect(() => {
    latestDraftRef.current = draft
  }, [draft])

  useEffect(() => {
    const persistNow = () => {
      const current = latestDraftRef.current
      if (current?.sessionId) void api.saveWorkout(current.sessionId, current, true).catch(() => undefined)
    }
    const onVisibility = () => { if (document.visibilityState === 'hidden') persistNow() }
    window.addEventListener('pagehide', persistNow)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      persistNow()
      window.removeEventListener('pagehide', persistNow)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  useEffect(() => {
    if (!draft?.startedAt) return
    const update = () => setElapsed(formatElapsedTime(draft.startedAt))
    update()
    const interval = window.setInterval(update, 1000)
    return () => window.clearInterval(interval)
  }, [draft?.startedAt])

  const selectedIds = useMemo(() => draft?.exercises.map((exercise) => exercise.exerciseId).join('|') ?? '', [draft])

  useEffect(() => {
    if (!selectedIds) return
    const ids = selectedIds.split('|')
    void Promise.all(ids.filter((id) => !history[id]).map(async (id) => {
      const response = await api.progress(id)
      return [id, response.sets] as const
    })).then((entries) => {
      if (entries.length) setHistory((current) => ({ ...current, ...Object.fromEntries(entries) }))
    }).catch(() => undefined)
  }, [history, selectedIds])

  if (loading || !data || !routine || !draft) return <LoadingState label="Preparando entrenamiento" />

  const updateSet = (blockId: string, setIndex: number, patch: Partial<WorkoutSetDraft>) => {
    setDraft((current) => current ? {
      ...current,
      exercises: current.exercises.map((exercise) => exercise.blockId === blockId ? {
        ...exercise,
        sets: exercise.sets.map((set, index) => index === setIndex ? { ...set, ...patch } : set),
      } : exercise),
    } : current)
  }

  const addSet = (blockId: string) => {
    setDraft((current) => current ? {
      ...current,
      exercises: current.exercises.map((exercise) => exercise.blockId === blockId ? {
        ...exercise,
        sets: [...exercise.sets, {
          setNumber: exercise.sets.length + 1,
          weight: exercise.sets.at(-1)?.weight ?? null,
          unit: exercise.sets.at(-1)?.unit ?? 'kg',
          reps: exercise.sets.at(-1)?.reps ?? null,
          rir: null,
          completed: false,
        }],
      } : exercise),
    } : current)
  }

  const loadLast = (blockId: string, exerciseId: string) => {
    const prior = history[exerciseId] ?? []
    if (!prior.length) return
    const lastDate = prior.at(-1)!.completed_at
    const lastSets = prior.filter((set) => set.completed_at === lastDate)
    setDraft((current) => current ? {
      ...current,
      exercises: current.exercises.map((exercise) => exercise.blockId === blockId ? {
        ...exercise,
        sets: lastSets.map((set, index) => ({
          setNumber: index + 1,
          weight: set.weight,
          unit: set.unit,
          reps: set.reps,
          rir: set.rir,
          completed: false,
          isFailure: Boolean(set.is_failure),
        })),
      } : exercise),
    } : current)
  }

  const finishWorkout = async () => {
    if (!draft.sessionId) return
    setFinishing(true)
    setError(null)
    try {
      await api.saveWorkout(draft.sessionId, draft)
      await api.completeWorkout(draft.sessionId)
      latestDraftRef.current = null
      localStorage.removeItem(storageKey)
      await refresh()
      navigate('/progress')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo finalizar el entrenamiento')
      setFinishing(false)
    }
  }

  const cancelWorkout = async () => {
    if (!draft.sessionId) return
    setCancelling(true)
    setError(null)
    try {
      await api.cancelWorkout(draft.sessionId)
      latestDraftRef.current = null
      localStorage.removeItem(storageKey)
      setShowCancelConfirm(false)
      await refresh()
      navigate('/routines')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo cancelar el entrenamiento')
      setCancelling(false)
      setShowCancelConfirm(false)
    }
  }

  const completedSets = draft.exercises.flatMap((exercise) => exercise.sets).filter((set) => set.completed).length
  const totalSets = draft.exercises.flatMap((exercise) => exercise.sets).length

  return (
    <div className="workout-page">
      <header className="workout-header">
        <Link to="/routines" className="icon-button"><ArrowLeft /></Link>
        <div><span>Entrenamiento activo</span><h1>{routine.name}</h1><p>{routine.description}</p></div>
        <div className="workout-header-status"><strong><Clock3 size={16} />{elapsed}</strong><div className={`sync-status ${syncState}`}><Save size={15} />{syncState === 'saving' ? 'Guardando' : syncState === 'error' ? 'Sin conexion' : 'Guardado'}</div></div>
      </header>

      <div className="workout-progress"><div><span style={{ width: `${totalSets ? (completedSets / totalSets) * 100 : 0}%` }} /></div><strong>{completedSets}/{totalSets} series</strong></div>
      {error ? <div className="inline-error">{error}</div> : null}

      <div className="exercise-stack">
        {routine.blocks.map((block) => {
          const exercise = draft.exercises.find((candidate) => candidate.blockId === block.id)
          if (!exercise) return null
          const option = block.options.find((candidate) => candidate.exerciseId === exercise.exerciseId) ?? block.options[0]
          const prior = history[exercise.exerciseId] ?? []
          const latest = prior.at(-1)

          return (
            <article className="workout-exercise" key={block.id}>
              <div className="exercise-visual">
                {option.imageUrl ? <img src={option.imageUrl} alt={exercise.exerciseName} /> : <Dumbbell size={52} />}
                <span>{String(block.position).padStart(2, '0')}</span>
              </div>
              <div className="exercise-workspace">
                <div className="exercise-title-row">
                  <div><small>{block.label}</small><h2>{exercise.exerciseName}</h2></div>
                  {block.options.length > 1 ? (
                    <label className="alternative-select">Variar ejercicio <ChevronDown size={15} />
                      <select value={exercise.exerciseId} onChange={(event) => setDraft((current) => current ? selectBlockExercise(current, block, event.target.value) : current)}>
                        {block.options.map((candidate) => <option value={candidate.exerciseId} key={candidate.exerciseId}>{candidate.exerciseName}</option>)}
                      </select>
                    </label>
                  ) : null}
                </div>

                {latest ? (
                  <button className="last-performance" onClick={() => loadLast(block.id, exercise.exerciseId)}>
                    <Trophy size={17} /><span>Ultimo registro: <strong>{latest.weight} {latest.unit} x {latest.reps ?? '-'}</strong></span><em><RotateCcw size={14} /> Usar</em>
                  </button>
                ) : <div className="last-performance empty">Primera marca: completa una serie para iniciar el progreso.</div>}

                <div className="set-table">
                  <div className="set-head"><span>Serie</span><span>Peso</span><span>Unidad</span><span>Reps</span><span>RIR</span><span>Hecho</span></div>
                  {exercise.sets.map((set, setIndex) => (
                    <div className={`set-row ${set.completed ? 'completed' : ''}`} key={set.setNumber}>
                      <span className="set-number">{set.setNumber}</span>
                      <input aria-label={`Peso serie ${set.setNumber}`} inputMode="decimal" type="number" min="0" step="0.5" value={set.weight ?? ''} onChange={(event) => updateSet(block.id, setIndex, { weight: event.target.value === '' ? null : Number(event.target.value) })} />
                      <select aria-label={`Unidad serie ${set.setNumber}`} value={set.unit} onChange={(event) => updateSet(block.id, setIndex, { unit: event.target.value as LoadUnit })}><option value="kg">kg</option><option value="lb">lb</option><option value="plates">discos</option></select>
                      <input aria-label={`Repeticiones serie ${set.setNumber}`} inputMode="numeric" type="number" min="0" value={set.reps ?? ''} onChange={(event) => updateSet(block.id, setIndex, { reps: event.target.value === '' ? null : Number(event.target.value) })} />
                      <input aria-label={`RIR serie ${set.setNumber}`} inputMode="decimal" type="number" min="0" max="10" value={set.rir ?? ''} onChange={(event) => updateSet(block.id, setIndex, { rir: event.target.value === '' ? null : Number(event.target.value) })} />
                      <button aria-label={`Completar serie ${set.setNumber}`} className="complete-set" onClick={() => updateSet(block.id, setIndex, { completed: !set.completed })}><Check /></button>
                    </div>
                  ))}
                </div>
                <button className="add-set" onClick={() => addSet(block.id)}><Plus size={16} /> Anadir serie</button>
              </div>
            </article>
          )
        })}
      </div>

      <div className="finish-bar">
        <div><strong>{completedSets} series completadas</strong><span>Los cambios se guardan automaticamente</span></div>
        <div className="finish-actions">
          <button className="button danger" disabled={finishing || cancelling} onClick={() => setShowCancelConfirm(true)}>Cancelar <XCircle size={18} /></button>
          <button className="button primary" disabled={finishing || cancelling || completedSets === 0} onClick={finishWorkout}>{finishing ? 'Finalizando...' : 'Finalizar entrenamiento'} <Check size={18} /></button>
        </div>
      </div>

      {showCancelConfirm ? (
        <div className="confirm-overlay" role="presentation" onMouseDown={() => !cancelling && setShowCancelConfirm(false)}>
          <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="cancel-workout-title" onMouseDown={(event) => event.stopPropagation()}>
            <XCircle size={38} />
            <div><span>Entrenamiento activo</span><h2 id="cancel-workout-title">¿Cancelar entrenamiento?</h2></div>
            <p>El cronometro se detendra y esta sesion quedara registrada como cancelada. No contara en tu progreso ni en tus estadisticas.</p>
            <div className="confirm-actions">
              <button className="button" disabled={cancelling} onClick={() => setShowCancelConfirm(false)}>Volver</button>
              <button className="button danger solid" disabled={cancelling} onClick={cancelWorkout}>{cancelling ? 'Cancelando...' : 'Si, cancelar'}</button>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  )
}

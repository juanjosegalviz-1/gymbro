import { ArrowDown, ArrowLeft, ArrowUp, Plus, Save, Search, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { useApp } from '../context/app-context'
import { api } from '../lib/api'
import { moveRoutineExercise, routineToEditorExercises } from '../lib/routine-editor'
import type { Exercise, Routine, RoutineEditorExercise } from '../types'
import { PageHeader } from './PageHeader'

export function RoutineBuilder({ routine }: { routine?: Routine }) {
  const navigate = useNavigate()
  const { refresh, data } = useApp()
  const [name, setName] = useState(routine?.name ?? '')
  const [description, setDescription] = useState(routine?.description ?? '')
  const [search, setSearch] = useState('')
  const [results, setResults] = useState<Exercise[]>([])
  const [selected, setSelected] = useState<RoutineEditorExercise[]>(() => routine ? routineToEditorExercises(routine) : [])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const editing = Boolean(routine)
  const editingActiveRoutine = data?.activeWorkout?.routine_id === routine?.id

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void api.exercises(search, 0, 30).then((response) => setResults(response.exercises))
    }, 200)
    return () => window.clearTimeout(timeout)
  }, [search])

  const addExercise = (exercise: Exercise) => {
    setSelected((current) => current.some((item) => item.exerciseId === exercise.id) ? current : [
      ...current,
      { exerciseId: exercise.id, name: exercise.nameEs ?? exercise.name, sets: 3, notes: '' },
    ])
  }

  const updateExercise = (exerciseId: string, patch: Partial<RoutineEditorExercise>) => {
    setSelected((current) => current.map((item) => item.exerciseId === exerciseId ? { ...item, ...patch } : item))
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!selected.length) return setError('Agrega al menos un ejercicio')
    setSaving(true)
    setError(null)
    const input = { name, description, exercises: selected.map(({ exerciseId, sets, notes }) => ({ exerciseId, sets, notes })) }
    try {
      if (routine) await api.updateRoutine(routine.id, input)
      else await api.createRoutine(input)
      await refresh()
      navigate('/routines')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo guardar la rutina')
      setSaving(false)
    }
  }

  return (
    <div className="page form-page">
      <PageHeader title={editing ? `Editar ${routine?.name}` : 'Nueva rutina'} subtitle={editing ? 'Agrega, quita, ordena y ajusta los ejercicios.' : 'Elige ejercicios y define cuantas series haras.'} action={<Link className="button" to="/routines"><ArrowLeft size={18} /> Volver</Link>} />
      {editingActiveRoutine ? <div className="editor-notice">Esta rutina esta activa. Los cambios se usaran en el proximo entrenamiento y no alteraran las series actuales.</div> : null}
      <form className="routine-editor" onSubmit={submit}>
        {error ? <div className="inline-error">{error}</div> : null}
        <section className="editor-form">
          <div className="form-grid">
            <label><span>Nombre de la rutina</span><input required minLength={2} value={name} onChange={(event) => setName(event.target.value)} placeholder="Ej. Upper" /></label>
            <label><span>Descripcion</span><input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Pecho, espalda y brazos" /></label>
          </div>
        </section>

        <div className="routine-builder-grid">
          <section className="exercise-picker panel">
            <div className="picker-search"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar ejercicio para agregar" /></div>
            <div className="picker-results">{results.map((exercise) => {
              const added = selected.some((item) => item.exerciseId === exercise.id)
              return <button type="button" disabled={added} key={exercise.id} onClick={() => addExercise(exercise)}><Plus size={16} /><span>{exercise.nameEs ?? exercise.name}</span><small>{added ? 'Agregado' : exercise.primaryMuscles[0] ?? exercise.category}</small></button>
            })}</div>
          </section>
          <section className="selected-exercises panel">
            <div className="panel-heading"><h2>Ejercicios de la rutina</h2><span>{selected.length}</span></div>
            {selected.length ? selected.map((exercise, index) => (
              <div className="selected-exercise" key={exercise.exerciseId}>
                <b>{index + 1}</b>
                <div><strong>{exercise.name}</strong><input value={exercise.notes} onChange={(event) => updateExercise(exercise.exerciseId, { notes: event.target.value })} placeholder="Notas opcionales" /></div>
                <label><span>Series</span><input type="number" min="1" max="20" value={exercise.sets} onChange={(event) => updateExercise(exercise.exerciseId, { sets: Number(event.target.value) })} /></label>
                <div className="routine-order-actions">
                  <button type="button" disabled={index === 0} aria-label={`Subir ${exercise.name}`} onClick={() => setSelected((current) => moveRoutineExercise(current, index, -1))}><ArrowUp size={15} /></button>
                  <button type="button" disabled={index === selected.length - 1} aria-label={`Bajar ${exercise.name}`} onClick={() => setSelected((current) => moveRoutineExercise(current, index, 1))}><ArrowDown size={15} /></button>
                  <button className="remove" type="button" aria-label={`Eliminar ${exercise.name}`} onClick={() => setSelected((current) => current.filter((item) => item.exerciseId !== exercise.exerciseId))}><Trash2 size={16} /></button>
                </div>
              </div>
            )) : <div className="empty-selection">Busca y agrega ejercicios a la rutina.</div>}
          </section>
        </div>
        <button className="button primary" disabled={saving || !selected.length} type="submit"><Save size={18} /> {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Guardar rutina'}</button>
      </form>
    </div>
  )
}

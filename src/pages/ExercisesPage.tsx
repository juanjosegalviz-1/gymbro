import { Dumbbell, Plus, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { LoadingState } from '../components/LoadingState'
import { PageHeader } from '../components/PageHeader'
import { api } from '../lib/api'
import type { Exercise } from '../types'

export function ExercisesPage() {
  const [search, setSearch] = useState('')
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setLoading(true)
      api.exercises(search).then((response) => setExercises(response.exercises)).finally(() => setLoading(false))
    }, 250)
    return () => window.clearTimeout(timeout)
  }, [search])

  return (
    <div className="page">
      <PageHeader title="Biblioteca de ejercicios" subtitle="Catalogo abierto con imagenes, musculos, equipo e instrucciones." action={<Link className="button primary" to="/exercises/new"><Plus size={18} /> Nuevo ejercicio</Link>} />
      <label className="search-box"><Search size={20} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar press, curl, squat, espalda..." /></label>
      {loading ? <LoadingState label="Buscando ejercicios" /> : (
        <div className="exercise-grid">
          {exercises.map((exercise) => (
            <article className="exercise-card" key={exercise.id}>
              <div className="exercise-card-image">{exercise.imageUrl ? <img loading="lazy" src={exercise.imageUrl} alt={exercise.nameEs ?? exercise.name} /> : <Dumbbell size={42} />}</div>
              <div><span>{exercise.primaryMuscles[0]?.replaceAll('_', ' ') ?? exercise.category ?? 'fuerza'}</span><h2>{exercise.nameEs ?? exercise.name}</h2><p>{exercise.equipment.join(' · ') || 'Peso libre / corporal'}</p></div>
              {exercise.licenseUrl ? <a href={exercise.licenseUrl} target="_blank" rel="noreferrer">Fuente: {exercise.licenseName}</a> : null}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

import { ArrowRight, Layers3, Pencil, Plus, Timer } from 'lucide-react'
import { Link } from 'react-router-dom'

import { LoadingState } from '../components/LoadingState'
import { PageHeader } from '../components/PageHeader'
import { useApp } from '../context/app-context'

export function RoutinesPage() {
  const { data, loading } = useApp()
  if (loading || !data) return <LoadingState label="Cargando rutinas" />

  return (
    <div className="page">
      <PageHeader title="Rutinas" subtitle="Tus ejercicios estan organizados por bloques. En cada bloque de variantes eliges solo uno." action={<Link className="button primary" to="/routines/new"><Plus size={18} /> Nueva rutina</Link>} />
      {data.activeWorkout ? (
        <Link className="active-workout-banner" to={`/workout/${data.activeWorkout.routine_id}`}>
          <Timer size={20} /><div><strong>Entrenamiento en curso</strong><span>Continua donde lo dejaste. El tiempo y las series siguen guardados.</span></div><ArrowRight size={19} />
        </Link>
      ) : null}
      <div className="routine-cards">
        {data.routines.map((routine, routineIndex) => (
          <article className="routine-card" key={routine.id}>
            <div className="routine-card-top"><span>0{routineIndex + 1}</span><Layers3 /><div><h2>{routine.name}</h2><p>{routine.description}</p></div></div>
            <div className="routine-block-preview">
              {routine.blocks.map((block) => (
                <div key={block.id}>
                  <span>{block.position}</span>
                  <div><strong>{block.label}</strong><small>{block.options.map((option) => option.exerciseName).join(' / ')}</small></div>
                  {block.options.length > 1 ? <em>{block.options.length} opciones</em> : null}
                </div>
              ))}
            </div>
            <div className="routine-card-actions">
              <Link className="button" to={`/routines/${routine.id}/edit`}><Pencil size={17} /> Editar rutina</Link>
              <Link className="button primary" to={`/workout/${data.activeWorkout?.routine_id ?? routine.id}`}>{data.activeWorkout ? 'Continuar' : `Entrenar ${routine.name}`} <ArrowRight size={18} /></Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

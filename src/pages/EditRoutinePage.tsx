import { LoadingState } from '../components/LoadingState'
import { RoutineBuilder } from '../components/RoutineBuilder'
import { useApp } from '../context/app-context'
import { useParams } from 'react-router-dom'

export function EditRoutinePage() {
  const { routineId } = useParams()
  const { data, loading } = useApp()
  if (loading || !data) return <LoadingState label="Cargando rutina" />
  const routine = data.routines.find((candidate) => candidate.id === routineId)
  if (!routine) return <div className="error-state">Rutina no encontrada</div>
  return <RoutineBuilder routine={routine} />
}

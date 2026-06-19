import { Dumbbell } from 'lucide-react'

export function LoadingState({ label = 'Cargando entrenamiento' }: { label?: string }) {
  return <div className="loading-state"><Dumbbell size={28} /><span>{label}</span></div>
}

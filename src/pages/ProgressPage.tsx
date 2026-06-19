import { BarChart3, Dumbbell, TrendingUp } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { LoadingState } from '../components/LoadingState'
import { PageHeader } from '../components/PageHeader'
import { useApp } from '../context/app-context'
import { api } from '../lib/api'
import { createProgressPoints } from '../lib/metrics'
import type { ProgressSetRecord } from '../types'

export function ProgressPage() {
  const { data, loading } = useApp()
  const [params, setParams] = useSearchParams()
  const options = useMemo(() => {
    const map = new Map<string, string>()
    data?.routines.forEach((routine) => routine.blocks.forEach((block) => block.options.forEach((option) => map.set(option.exerciseId, option.exerciseName))))
    return Array.from(map, ([id, name]) => ({ id, name }))
  }, [data])
  const exerciseId = params.get('exercise') ?? data?.records[0]?.exerciseId ?? options[0]?.id
  const [sets, setSets] = useState<ProgressSetRecord[]>([])
  const [exerciseName, setExerciseName] = useState('')
  const [loadedExerciseId, setLoadedExerciseId] = useState<string | null>(null)

  useEffect(() => {
    if (!exerciseId) return
    api.progress(exerciseId).then((response) => {
      setSets(response.sets)
      setExerciseName(response.exercise.name)
      setLoadedExerciseId(exerciseId)
    })
  }, [exerciseId])

  const points = useMemo(() => createProgressPoints(sets.map((set) => ({ completedAt: set.completed_at, weight: set.weight, unit: set.unit, reps: set.reps ?? 0 }))), [sets])
  const platePoints = useMemo(() => sets.filter((set) => set.unit === 'plates').map((set) => ({ date: set.completed_at.slice(0, 10), plates: set.weight, reps: set.reps })), [sets])
  const chartData: Array<Record<string, string | number>> = points.length
    ? points.map((point) => ({ date: point.date, estimatedOneRepMaxKg: point.estimatedOneRepMaxKg }))
    : platePoints.map((point) => ({ date: point.date, plates: point.plates }))
  const dataKey = points.length ? 'estimatedOneRepMaxKg' : 'plates'
  const latest = points.at(-1)
  const first = points[0]
  const change = latest && first ? latest.estimatedOneRepMaxKg - first.estimatedOneRepMaxKg : 0

  if (loading || !data) return <LoadingState label="Calculando progreso" />

  return (
    <div className="page progress-page-view">
      <PageHeader title="Progreso" subtitle="Compara fuerza estimada, mejor peso y volumen entre entrenamientos." />
      <div className="progress-toolbar"><label><Dumbbell size={18} /><select value={exerciseId ?? ''} onChange={(event) => setParams({ exercise: event.target.value })}>{options.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}</select></label></div>
      <section className="progress-summary">
        <article><span>Ejercicio</span><strong>{exerciseName || 'Sin datos'}</strong></article>
        <article><span>Mejor e1RM</span><strong>{points.length ? `${Math.max(...points.map((point) => point.estimatedOneRepMaxKg)).toFixed(1)} kg` : platePoints.length ? `${Math.max(...platePoints.map((point) => point.plates))} discos` : '-'}</strong></article>
        <article><span>Cambio total</span><strong className={change >= 0 ? 'positive' : 'negative'}>{points.length ? `${change >= 0 ? '+' : ''}${change.toFixed(1)} kg` : '-'}</strong></article>
        <article><span>Registros</span><strong>{new Set(sets.map((set) => set.completed_at.slice(0, 10))).size}</strong></article>
      </section>
      <section className="panel large-progress-chart">
        <div className="panel-heading"><div><span className="eyebrow">Tendencia</span><h2>{points.length ? 'Fuerza estimada' : 'Carga en discos'}</h2></div><TrendingUp className="lime" /></div>
        {loadedExerciseId !== exerciseId ? <LoadingState /> : chartData.length ? (
          <div className="chart-wrap tall"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData} margin={{ top: 15, right: 20, left: -10, bottom: 5 }}><XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: '#858a84' }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: '#858a84' }} /><Tooltip contentStyle={{ background: '#171a17', border: '1px solid #343834', borderRadius: 8 }} /><Line type="monotone" dataKey={dataKey} stroke="#c7ff32" strokeWidth={3} dot={{ fill: '#0d0f0d', stroke: '#c7ff32', strokeWidth: 3, r: 5 }} /></LineChart></ResponsiveContainer></div>
        ) : <div className="empty-chart"><BarChart3 size={42} /><strong>Aun no hay progreso que comparar</strong><span>Completa otro entrenamiento con este ejercicio.</span></div>}
      </section>
      <section className="panel set-history-panel"><div className="panel-heading"><div><span className="eyebrow">Detalle</span><h2>Series registradas</h2></div></div><div className="set-history-table"><div><span>Fecha</span><span>Peso</span><span>Reps</span><span>RIR</span></div>{sets.slice().reverse().slice(0, 18).map((set, index) => <div key={`${set.completed_at}-${index}`}><span>{set.completed_at.slice(0, 10)}</span><strong>{set.weight} {set.unit === 'plates' ? 'discos' : set.unit}</strong><span>{set.reps ?? '-'}</span><span>{set.rir ?? '-'}</span></div>)}</div></section>
    </div>
  )
}

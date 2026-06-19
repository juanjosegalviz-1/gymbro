import { ArrowRight, CalendarDays, Dumbbell, Flame, Timer, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { LoadingState } from '../components/LoadingState'
import { PageHeader } from '../components/PageHeader'
import { useApp } from '../context/app-context'

const dateFormatter = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' })

export function DashboardPage() {
  const { data, error, loading } = useApp()
  if (loading) return <LoadingState />
  if (!data || error) return <div className="error-state">{error ?? 'No hay datos disponibles'}</div>

  const totalVolume = data.weeklyVolume.reduce((sum, point) => sum + Number(point.volumeKg), 0)
  const totalSets = data.weeklyVolume.reduce((sum, point) => sum + Number(point.sets), 0)
  const firstRoutine = data.routines[0]

  return (
    <div className="page dashboard-page">
      <PageHeader
        title="Entrenamiento de hoy"
        subtitle={new Intl.DateTimeFormat('es-CO', { dateStyle: 'full' }).format(new Date())}
        action={data.activeWorkout ? <Link className="button primary" to={`/workout/${data.activeWorkout.routine_id}`}><Timer size={18} /> Continuar</Link> : firstRoutine ? <Link className="button primary" to={`/workout/${firstRoutine.id}`}>Iniciar rutina <ArrowRight size={18} /></Link> : null}
      />

      <section className="stats-strip">
        <article><Flame /><span>Volumen registrado</span><strong>{Math.round(totalVolume).toLocaleString('es-CO')} kg</strong></article>
        <article><Dumbbell /><span>Series completadas</span><strong>{totalSets}</strong></article>
        <article><CalendarDays /><span>Entrenamientos</span><strong>{data.recentWorkouts.length}</strong></article>
        <article><Trophy /><span>Mejores marcas</span><strong>{data.records.length}</strong></article>
      </section>

      <div className="dashboard-grid">
        <section className="panel routine-panel">
          <div className="panel-heading"><div><span className="eyebrow">Tu plan</span><h2>Elige el dia</h2></div><Link to="/routines">Ver rutina</Link></div>
          <div className="routine-list">
            {data.routines.map((routine, index) => (
              <Link to={`/workout/${routine.id}`} className="routine-row" key={routine.id}>
                <span className="routine-index">0{index + 1}</span>
                <div><strong>{routine.name}</strong><span>{routine.description} · {routine.blocks.length} bloques</span></div>
                <ArrowRight size={18} />
              </Link>
            ))}
          </div>
        </section>

        <section className="panel records-panel">
          <div className="panel-heading"><div><span className="eyebrow">Rendimiento</span><h2>Mejores marcas</h2></div><Link to="/progress">Ver todas</Link></div>
          <div className="record-list">
            {data.records.slice(0, 5).map((record, index) => (
              <Link to={`/progress?exercise=${record.exerciseId}`} className="record-row" key={record.exerciseId}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <strong>{record.exerciseName}</strong>
                <b>{record.estimatedOneRepMaxKg} kg <small>e1RM</small></b>
                <em>PR</em>
              </Link>
            ))}
          </div>
        </section>

        <section className="panel progress-panel">
          <div className="panel-heading"><div><span className="eyebrow">Carga de trabajo</span><h2>Progreso de volumen</h2></div></div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.weeklyVolume} margin={{ top: 12, right: 10, left: -18, bottom: 0 }}>
                <XAxis dataKey="week" tickLine={false} axisLine={false} tick={{ fill: '#858a84', fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: '#858a84', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#171a17', border: '1px solid #343834', borderRadius: 8 }} />
                <Area type="monotone" dataKey="volumeKg" stroke="#c7ff32" strokeWidth={3} fill="#c7ff32" fillOpacity={0.08} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel history-panel">
          <div className="panel-heading"><div><span className="eyebrow">Historial</span><h2>Ultimos entrenamientos</h2></div></div>
          <div className="history-list">
            {data.recentWorkouts.slice(0, 4).map((workout) => (
              <div key={workout.id}><CalendarDays size={18} /><div><strong>{workout.routineName}</strong><span>{dateFormatter.format(new Date(workout.completedAt))}</span></div><b>{workout.totalSets} series</b></div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

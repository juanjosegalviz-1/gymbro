import { ArrowLeft, Save } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { PageHeader } from '../components/PageHeader'
import { useApp } from '../context/app-context'
import { api } from '../lib/api'

export function NewExercisePage() {
  const navigate = useNavigate()
  const { refresh } = useApp()
  const [form, setForm] = useState({ name: '', muscleGroup: '', equipment: '', imageUrl: '', instructions: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await api.createExercise(form)
      await refresh()
      navigate('/exercises')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo crear el ejercicio')
      setSaving(false)
    }
  }

  return (
    <div className="page form-page">
      <PageHeader title="Nuevo ejercicio" subtitle="Se guardara permanentemente en tu biblioteca de Cloudflare." action={<Link className="button" to="/exercises"><ArrowLeft size={18} /> Volver</Link>} />
      <form className="editor-form" onSubmit={submit}>
        {error ? <div className="inline-error">{error}</div> : null}
        <div className="form-grid">
          <label><span>Nombre</span><input required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Ej. Remo unilateral" /></label>
          <label><span>Grupo muscular</span><input required minLength={2} value={form.muscleGroup} onChange={(event) => setForm({ ...form, muscleGroup: event.target.value })} placeholder="Ej. espalda" /></label>
          <label><span>Equipo</span><input value={form.equipment} onChange={(event) => setForm({ ...form, equipment: event.target.value })} placeholder="Ej. polea" /></label>
          <label><span>URL de imagen (opcional)</span><input type="url" value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} placeholder="https://..." /></label>
          <label className="full"><span>Instrucciones</span><textarea value={form.instructions} onChange={(event) => setForm({ ...form, instructions: event.target.value })} placeholder="Describe como ejecutar el ejercicio" /></label>
        </div>
        <button className="button primary" disabled={saving} type="submit"><Save size={18} /> {saving ? 'Guardando...' : 'Guardar ejercicio'}</button>
      </form>
    </div>
  )
}

import { Hono } from 'hono'

import { safeTokenEqual } from './auth'
import { CANCEL_ACTIVE_WORKOUT_SQL, loadActiveWorkout, loadRoutines, parseJsonArray, WORKOUT_OPTION_SCOPE_SQL } from './db'
import { exerciseCreateSchema, routineCreateSchema, routineUpdateSchema, workoutSaveSchema, workoutStartSchema } from './validation'

type AppEnv = { Bindings: Env & { APP_TOKEN: string } }

const app = new Hono<AppEnv>()

app.use('/api/*', async (context, next) => {
  if (context.req.path === '/api/health') return next()
  const authorization = context.req.header('Authorization') ?? ''
  const suppliedToken = authorization.startsWith('Bearer ') ? authorization.slice(7) : ''
  if (!await safeTokenEqual(context.env.APP_TOKEN, suppliedToken)) {
    return context.json({ error: 'Acceso no autorizado' }, 401)
  }
  return next()
})

app.get('/api/health', (context) => context.json({ ok: true, service: 'gymbro' }))

app.get('/api/bootstrap', async (context) => {
  const db = context.env.DB
  const [routines, recentResult, recordResult, weeklyResult, activeResult] = await Promise.all([
    loadRoutines(db),
    db.prepare(`
      SELECT ws.id, rt.name AS routine_name, ws.completed_at,
        COUNT(CASE WHEN wset.completed = 1 THEN 1 END) AS total_sets,
        ROUND(COALESCE(SUM(CASE
          WHEN wset.completed = 1 AND wset.unit = 'kg' THEN wset.weight * wset.reps
          WHEN wset.completed = 1 AND wset.unit = 'lb' THEN (wset.weight / 2.2046226218) * wset.reps
          ELSE 0 END), 0), 1) AS volume_kg
      FROM workout_sessions ws
      JOIN routine_templates rt ON rt.id = ws.routine_id
      LEFT JOIN workout_exercises we ON we.session_id = ws.id
      LEFT JOIN workout_sets wset ON wset.workout_exercise_id = we.id
      WHERE ws.status = 'completed'
      GROUP BY ws.id
      ORDER BY ws.completed_at DESC
      LIMIT 8
    `).all(),
    db.prepare(`
      SELECT e.id AS exercise_id, COALESCE(e.name_es, e.name) AS exercise_name,
        ROUND(MAX(CASE WHEN wset.unit = 'kg' THEN wset.weight ELSE wset.weight / 2.2046226218 END), 1) AS weight_kg,
        MAX(wset.reps) AS reps,
        ROUND(MAX((CASE WHEN wset.unit = 'kg' THEN wset.weight ELSE wset.weight / 2.2046226218 END) * (1 + COALESCE(wset.reps, 0) / 30.0)), 1) AS estimated_one_rep_max_kg
      FROM workout_sets wset
      JOIN workout_exercises we ON we.id = wset.workout_exercise_id
      JOIN workout_sessions ws ON ws.id = we.session_id
      JOIN exercises e ON e.id = we.exercise_id
      WHERE ws.status = 'completed' AND wset.completed = 1 AND wset.unit IN ('kg', 'lb')
      GROUP BY e.id
      ORDER BY estimated_one_rep_max_kg DESC
      LIMIT 6
    `).all(),
    db.prepare(`
      SELECT strftime('%Y-%W', ws.completed_at) AS week,
        ROUND(COALESCE(SUM(CASE
          WHEN wset.unit = 'kg' THEN wset.weight * wset.reps
          WHEN wset.unit = 'lb' THEN (wset.weight / 2.2046226218) * wset.reps
          ELSE 0 END), 0), 1) AS volume_kg,
        COUNT(CASE WHEN wset.completed = 1 THEN 1 END) AS sets
      FROM workout_sessions ws
      JOIN workout_exercises we ON we.session_id = ws.id
      JOIN workout_sets wset ON wset.workout_exercise_id = we.id
      WHERE ws.status = 'completed' AND wset.completed = 1
      GROUP BY week
      ORDER BY week
      LIMIT 12
    `).all(),
    db.prepare(`SELECT id, routine_id, started_at FROM workout_sessions WHERE status = 'active' ORDER BY started_at DESC LIMIT 1`).first(),
  ])

  return context.json({
    routines,
    recentWorkouts: recentResult.results.map((row) => ({
      id: row.id,
      routineName: row.routine_name,
      completedAt: row.completed_at,
      totalSets: row.total_sets,
      volumeKg: row.volume_kg,
    })),
    records: recordResult.results.map((row) => ({
      exerciseId: row.exercise_id,
      exerciseName: row.exercise_name,
      weightKg: row.weight_kg,
      reps: row.reps,
      estimatedOneRepMaxKg: row.estimated_one_rep_max_kg,
    })),
    weeklyVolume: weeklyResult.results.map((row) => ({
      week: row.week,
      volumeKg: row.volume_kg,
      sets: row.sets,
    })),
    activeWorkout: activeResult,
  })
})

app.get('/api/exercises', async (context) => {
  const search = (context.req.query('search') ?? '').trim()
  const muscle = (context.req.query('muscle') ?? '').trim()
  const limit = Math.min(Math.max(Number(context.req.query('limit') ?? 48), 1), 100)
  const offset = Math.max(Number(context.req.query('offset') ?? 0), 0)
  const likeSearch = `%${search}%`
  const likeMuscle = `%${muscle}%`

  const result = await context.env.DB.prepare(`
    SELECT id, name, name_es, category, primary_muscles, secondary_muscles,
      equipment, instructions, image_url, license_name, license_url, license_author
    FROM exercises
    WHERE (? = '' OR name LIKE ? COLLATE NOCASE OR name_es LIKE ? COLLATE NOCASE)
      AND (? = '' OR primary_muscles LIKE ? COLLATE NOCASE)
    ORDER BY CASE WHEN source = 'personal-routine' THEN 0 ELSE 1 END, COALESCE(name_es, name)
    LIMIT ? OFFSET ?
  `).bind(search, likeSearch, likeSearch, muscle, likeMuscle, limit, offset).all<{
    id: string
    name: string
    name_es: string | null
    category: string | null
    primary_muscles: string
    secondary_muscles: string
    equipment: string
    instructions: string
    image_url: string | null
    license_name: string | null
    license_url: string | null
    license_author: string | null
  }>()

  return context.json({
    exercises: result.results.map((exercise) => ({
      id: exercise.id,
      name: exercise.name,
      nameEs: exercise.name_es,
      category: exercise.category,
      primaryMuscles: parseJsonArray(exercise.primary_muscles),
      secondaryMuscles: parseJsonArray(exercise.secondary_muscles),
      equipment: parseJsonArray(exercise.equipment),
      instructions: parseJsonArray(exercise.instructions),
      imageUrl: exercise.image_url,
      licenseName: exercise.license_name,
      licenseUrl: exercise.license_url,
      licenseAuthor: exercise.license_author,
    })),
    nextOffset: offset + result.results.length,
  })
})

app.post('/api/exercises', async (context) => {
  const parsed = exerciseCreateSchema.safeParse(await context.req.json().catch(() => null))
  if (!parsed.success) return context.json({ error: 'Datos de ejercicio invalidos', details: parsed.error.issues }, 400)

  const id = `custom-${crypto.randomUUID()}`
  const slugBase = parsed.data.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'ejercicio'
  const slug = `${slugBase}-${id.slice(-8)}`
  await context.env.DB.prepare(`
    INSERT INTO exercises (
      id, slug, name, category, primary_muscles, equipment, instructions,
      image_url, source
    ) VALUES (?, ?, ?, 'strength', ?, ?, ?, ?, 'custom')
  `).bind(
    id,
    slug,
    parsed.data.name,
    JSON.stringify([parsed.data.muscleGroup]),
    JSON.stringify(parsed.data.equipment ? [parsed.data.equipment] : []),
    JSON.stringify(parsed.data.instructions ? [parsed.data.instructions] : []),
    parsed.data.imageUrl || null,
  ).run()

  return context.json({ id, name: parsed.data.name }, 201)
})

app.post('/api/routines', async (context) => {
  const parsed = routineCreateSchema.safeParse(await context.req.json().catch(() => null))
  if (!parsed.success) return context.json({ error: 'Datos de rutina invalidos', details: parsed.error.issues }, 400)

  const uniqueExerciseIds = [...new Set(parsed.data.exercises.map((exercise) => exercise.exerciseId))]
  if (uniqueExerciseIds.length !== parsed.data.exercises.length) {
    return context.json({ error: 'No repitas el mismo ejercicio en una rutina' }, 400)
  }

  const placeholders = uniqueExerciseIds.map(() => '?').join(', ')
  const existing = await context.env.DB.prepare(`
    SELECT id, COALESCE(name_es, name) AS name FROM exercises WHERE id IN (${placeholders})
  `).bind(...uniqueExerciseIds).all<{ id: string; name: string }>()
  if (existing.results.length !== uniqueExerciseIds.length) {
    return context.json({ error: 'Uno de los ejercicios no existe' }, 400)
  }

  const names = new Map(existing.results.map((exercise) => [exercise.id, exercise.name]))
  const positionResult = await context.env.DB.prepare(`SELECT COALESCE(MAX(position), 0) + 1 AS position FROM routine_templates`).first<{ position: number }>()
  const routineId = `routine-${crypto.randomUUID()}`
  const statements: D1PreparedStatement[] = [
    context.env.DB.prepare(`INSERT INTO routine_templates (id, name, description, position, active) VALUES (?, ?, ?, ?, 1)`)
      .bind(routineId, parsed.data.name, parsed.data.description, positionResult?.position ?? 1),
  ]

  parsed.data.exercises.forEach((exercise, index) => {
    const blockId = `${routineId}-block-${index + 1}`
    statements.push(
      context.env.DB.prepare(`INSERT INTO routine_blocks (id, routine_id, position, label, selection_mode) VALUES (?, ?, ?, ?, 'single')`)
        .bind(blockId, routineId, index + 1, names.get(exercise.exerciseId) ?? `Ejercicio ${index + 1}`),
      context.env.DB.prepare(`INSERT INTO routine_block_options (id, block_id, exercise_id, position, default_sets, notes) VALUES (?, ?, ?, 1, ?, ?)`)
        .bind(`${blockId}-option-1`, blockId, exercise.exerciseId, exercise.sets, exercise.notes),
    )
  })
  await context.env.DB.batch(statements)

  return context.json({ id: routineId, name: parsed.data.name }, 201)
})

app.put('/api/routines/:routineId', async (context) => {
  const routineId = context.req.param('routineId')
  const parsed = routineUpdateSchema.safeParse(await context.req.json().catch(() => null))
  if (!parsed.success) return context.json({ error: 'Datos de rutina invalidos', details: parsed.error.issues }, 400)

  const [routine, activeBlocks] = await Promise.all([
    context.env.DB.prepare(`SELECT id FROM routine_templates WHERE id = ? AND active = 1`).bind(routineId).first(),
    context.env.DB.prepare(`SELECT id FROM routine_blocks WHERE routine_id = ? AND active = 1 ORDER BY position`).bind(routineId).all<{ id: string }>(),
  ])
  if (!routine) return context.json({ error: 'Rutina no encontrada' }, 404)

  const uniqueExerciseIds = [...new Set(parsed.data.exercises.map((exercise) => exercise.exerciseId))]
  if (uniqueExerciseIds.length !== parsed.data.exercises.length) {
    return context.json({ error: 'No repitas el mismo ejercicio en una rutina' }, 400)
  }

  const placeholders = uniqueExerciseIds.map(() => '?').join(', ')
  const existing = await context.env.DB.prepare(`
    SELECT id, COALESCE(name_es, name) AS name FROM exercises WHERE id IN (${placeholders})
  `).bind(...uniqueExerciseIds).all<{ id: string; name: string }>()
  if (existing.results.length !== uniqueExerciseIds.length) {
    return context.json({ error: 'Uno de los ejercicios no existe' }, 400)
  }

  const names = new Map(existing.results.map((exercise) => [exercise.id, exercise.name]))
  const statements: D1PreparedStatement[] = [
    context.env.DB.prepare(`UPDATE routine_templates SET name = ?, description = ? WHERE id = ?`)
      .bind(parsed.data.name, parsed.data.description, routineId),
  ]

  activeBlocks.results.forEach((block, index) => {
    statements.push(
      context.env.DB.prepare(`UPDATE routine_blocks SET active = 0, position = ? WHERE id = ?`)
        .bind(-Date.now() - index, block.id),
    )
  })

  parsed.data.exercises.forEach((exercise, index) => {
    const blockId = `${routineId}-block-${crypto.randomUUID()}`
    statements.push(
      context.env.DB.prepare(`INSERT INTO routine_blocks (id, routine_id, position, label, selection_mode, active) VALUES (?, ?, ?, ?, 'single', 1)`)
        .bind(blockId, routineId, index + 1, names.get(exercise.exerciseId) ?? `Ejercicio ${index + 1}`),
      context.env.DB.prepare(`INSERT INTO routine_block_options (id, block_id, exercise_id, position, default_sets, notes) VALUES (?, ?, ?, 1, ?, ?)`)
        .bind(`${blockId}-option-1`, blockId, exercise.exerciseId, exercise.sets, exercise.notes),
    )
  })

  await context.env.DB.batch(statements)
  return context.json({ id: routineId, name: parsed.data.name, updated: true })
})

app.get('/api/exercises/:exerciseId/progress', async (context) => {
  const exerciseId = context.req.param('exerciseId')
  const [exercise, sets] = await Promise.all([
    context.env.DB.prepare(`SELECT id, COALESCE(name_es, name) AS name, image_url FROM exercises WHERE id = ?`).bind(exerciseId).first(),
    context.env.DB.prepare(`
      SELECT ws.completed_at, wset.weight, wset.unit, wset.reps, wset.rir, wset.is_failure
      FROM workout_sets wset
      JOIN workout_exercises we ON we.id = wset.workout_exercise_id
      JOIN workout_sessions ws ON ws.id = we.session_id
      WHERE we.exercise_id = ? AND ws.status = 'completed' AND wset.completed = 1
      ORDER BY ws.completed_at, wset.set_number
    `).bind(exerciseId).all(),
  ])

  if (!exercise) return context.json({ error: 'Ejercicio no encontrado' }, 404)
  return context.json({ exercise, sets: sets.results })
})

app.post('/api/workouts', async (context) => {
  const parsed = workoutStartSchema.safeParse(await context.req.json().catch(() => null))
  if (!parsed.success) return context.json({ error: 'Rutina invalida' }, 400)

  const active = await loadActiveWorkout(context.env.DB)
  if (active) return context.json({ ...active, resumed: true })

  const routine = await context.env.DB.prepare(`SELECT id FROM routine_templates WHERE id = ? AND active = 1`).bind(parsed.data.routineId).first()
  if (!routine) return context.json({ error: 'Rutina no encontrada' }, 404)

  const id = crypto.randomUUID()
  const startedAt = new Date().toISOString()
  await context.env.DB.prepare(`INSERT INTO workout_sessions (id, routine_id, started_at, status) VALUES (?, ?, ?, 'active')`)
    .bind(id, parsed.data.routineId, startedAt)
    .run()

  return context.json({ id, routineId: parsed.data.routineId, startedAt, exercises: [], resumed: false }, 201)
})

app.get('/api/workouts/active', async (context) => {
  return context.json({ activeWorkout: await loadActiveWorkout(context.env.DB) })
})

app.put('/api/workouts/:sessionId', async (context) => {
  const sessionId = context.req.param('sessionId')
  const parsed = workoutSaveSchema.safeParse(await context.req.json().catch(() => null))
  if (!parsed.success) return context.json({ error: 'Datos de entrenamiento invalidos', details: parsed.error.issues }, 400)

  const session = await context.env.DB.prepare(`SELECT id FROM workout_sessions WHERE id = ? AND status = 'active'`).bind(sessionId).first()
  if (!session) return context.json({ error: 'Entrenamiento activo no encontrado' }, 404)

  const optionChecks = parsed.data.exercises.map((exercise) =>
    context.env.DB.prepare(WORKOUT_OPTION_SCOPE_SQL).bind(sessionId, exercise.blockId, exercise.exerciseId),
  )
  const optionResults = await context.env.DB.batch(optionChecks)
  if (optionResults.some((result) => result.results.length === 0)) {
    return context.json({ error: 'Una variante no pertenece a la rutina' }, 400)
  }

  await context.env.DB.prepare(`DELETE FROM workout_exercises WHERE session_id = ?`).bind(sessionId).run()

  const statements: D1PreparedStatement[] = []
  parsed.data.exercises.forEach((exercise, exerciseIndex) => {
    const workoutExerciseId = crypto.randomUUID()
    statements.push(
      context.env.DB.prepare(`INSERT INTO workout_exercises (id, session_id, block_id, exercise_id, position, notes) VALUES (?, ?, ?, ?, ?, ?)`)
        .bind(workoutExerciseId, sessionId, exercise.blockId, exercise.exerciseId, exerciseIndex + 1, exercise.notes),
    )
    exercise.sets.forEach((set) => {
      statements.push(
        context.env.DB.prepare(`
          INSERT INTO workout_sets (id, workout_exercise_id, set_number, weight, unit, reps, rir, is_failure, completed)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          crypto.randomUUID(), workoutExerciseId, set.setNumber, set.weight, set.unit, set.reps,
          set.rir ?? null, set.isFailure ? 1 : 0, set.completed ? 1 : 0,
        ),
      )
    })
  })
  statements.push(context.env.DB.prepare(`UPDATE workout_sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = ?`).bind(sessionId))
  await context.env.DB.batch(statements)

  return context.json({ saved: true, savedAt: new Date().toISOString() })
})

app.post('/api/workouts/:sessionId/complete', async (context) => {
  const sessionId = context.req.param('sessionId')
  const completedSets = await context.env.DB.prepare(`
    SELECT COUNT(*) AS count
    FROM workout_sets wset
    JOIN workout_exercises we ON we.id = wset.workout_exercise_id
    WHERE we.session_id = ? AND wset.completed = 1
  `).bind(sessionId).first<{ count: number }>()

  if (!completedSets || completedSets.count === 0) {
    return context.json({ error: 'Completa al menos una serie antes de finalizar' }, 400)
  }

  const completedAt = new Date().toISOString()
  const result = await context.env.DB.prepare(`
    UPDATE workout_sessions SET status = 'completed', completed_at = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND status = 'active'
  `).bind(completedAt, sessionId).run()

  if (!result.meta.changes) return context.json({ error: 'Entrenamiento activo no encontrado' }, 404)
  return context.json({ completed: true, completedAt })
})

app.post('/api/workouts/:sessionId/cancel', async (context) => {
  const sessionId = context.req.param('sessionId')
  const result = await context.env.DB.prepare(CANCEL_ACTIVE_WORKOUT_SQL).bind(sessionId).run()

  if (!result.meta.changes) return context.json({ error: 'Entrenamiento activo no encontrado' }, 404)
  return context.json({ cancelled: true, cancelledAt: new Date().toISOString() })
})

app.get('/api/history', async (context) => {
  const result = await context.env.DB.prepare(`
    SELECT ws.id, ws.completed_at, rt.name AS routine_name,
      COUNT(CASE WHEN wset.completed = 1 THEN 1 END) AS total_sets,
      ROUND(COALESCE(SUM(CASE
        WHEN wset.completed = 1 AND wset.unit = 'kg' THEN wset.weight * wset.reps
        WHEN wset.completed = 1 AND wset.unit = 'lb' THEN (wset.weight / 2.2046226218) * wset.reps
        ELSE 0 END), 0), 1) AS volume_kg
    FROM workout_sessions ws
    JOIN routine_templates rt ON rt.id = ws.routine_id
    LEFT JOIN workout_exercises we ON we.session_id = ws.id
    LEFT JOIN workout_sets wset ON wset.workout_exercise_id = we.id
    WHERE ws.status = 'completed'
    GROUP BY ws.id
    ORDER BY ws.completed_at DESC
    LIMIT 50
  `).all()
  return context.json({ workouts: result.results })
})

app.notFound((context) => context.json({ error: 'Ruta no encontrada' }, 404))

app.onError((error, context) => {
  console.error(JSON.stringify({ event: 'request_error', message: error.message, path: context.req.path }))
  return context.json({ error: 'Error interno del servidor' }, 500)
})

export default app

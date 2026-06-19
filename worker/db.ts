interface RoutineRow {
  routine_id: string
  routine_name: string
  routine_description: string
  routine_position: number
  block_id: string
  block_position: number
  block_label: string
  muscle_group: string | null
  selection_mode: 'single'
  exercise_id: string
  exercise_name: string
  image_url: string | null
  option_position: number
  default_sets: number
  option_notes: string
}

export const WORKOUT_OPTION_SCOPE_SQL = `
  SELECT rbo.id
  FROM routine_block_options rbo
  JOIN routine_blocks rb ON rb.id = rbo.block_id
  JOIN workout_sessions session ON session.id = ?
  WHERE rbo.block_id = ? AND rbo.exercise_id = ?
    AND rb.routine_id = session.routine_id
    AND session.status = 'active'
`

export const CANCEL_ACTIVE_WORKOUT_SQL = `
  UPDATE workout_sessions
  SET status = 'cancelled', completed_at = NULL, updated_at = CURRENT_TIMESTAMP
  WHERE id = ? AND status = 'active'
`

export interface RoutineResponse {
  id: string
  name: string
  description: string
  blocks: Array<{
    id: string
    position: number
    label: string
    muscleGroup: string | null
    selectionMode: 'single'
    options: Array<{
      exerciseId: string
      exerciseName: string
      imageUrl: string | null
      defaultSets: number
      notes: string
    }>
  }>
}

export async function loadRoutines(db: D1Database): Promise<RoutineResponse[]> {
  const result = await db.prepare(`
    SELECT
      rt.id AS routine_id,
      rt.name AS routine_name,
      rt.description AS routine_description,
      rt.position AS routine_position,
      rb.id AS block_id,
      rb.position AS block_position,
      rb.label AS block_label,
      rb.muscle_group,
      rb.selection_mode,
      e.id AS exercise_id,
      COALESCE(e.name_es, e.name) AS exercise_name,
      e.image_url,
      rbo.position AS option_position,
      rbo.default_sets,
      rbo.notes AS option_notes
    FROM routine_templates rt
    JOIN routine_blocks rb ON rb.routine_id = rt.id
    JOIN routine_block_options rbo ON rbo.block_id = rb.id
    JOIN exercises e ON e.id = rbo.exercise_id
    WHERE rt.active = 1 AND rb.active = 1
    ORDER BY rt.position, rb.position, rbo.position
  `).all<RoutineRow>()

  const routines = new Map<string, RoutineResponse>()

  for (const row of result.results) {
    let routine = routines.get(row.routine_id)
    if (!routine) {
      routine = {
        id: row.routine_id,
        name: row.routine_name,
        description: row.routine_description,
        blocks: [],
      }
      routines.set(row.routine_id, routine)
    }

    let block = routine.blocks.find((candidate) => candidate.id === row.block_id)
    if (!block) {
      block = {
        id: row.block_id,
        position: row.block_position,
        label: row.block_label,
        muscleGroup: row.muscle_group,
        selectionMode: row.selection_mode,
        options: [],
      }
      routine.blocks.push(block)
    }

    block.options.push({
      exerciseId: row.exercise_id,
      exerciseName: row.exercise_name,
      imageUrl: row.image_url,
      defaultSets: row.default_sets,
      notes: row.option_notes,
    })
  }

  return Array.from(routines.values())
}

export function parseJsonArray(value: string | null): string[] {
  if (!value) return []
  try {
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

interface ActiveWorkoutSetRow {
  session_id: string
  routine_id: string
  started_at: string
  workout_exercise_id: string | null
  block_id: string | null
  exercise_id: string | null
  exercise_name: string | null
  notes: string | null
  set_number: number | null
  weight: number | null
  unit: 'kg' | 'lb' | 'plates' | null
  reps: number | null
  rir: number | null
  completed: number | null
  is_failure: number | null
}

export async function loadActiveWorkout(db: D1Database) {
  const result = await db.prepare(`
    SELECT session.id AS session_id, session.routine_id, session.started_at,
      we.id AS workout_exercise_id, we.block_id, we.exercise_id,
      COALESCE(e.name_es, e.name) AS exercise_name, we.notes,
      wset.set_number, wset.weight, wset.unit, wset.reps, wset.rir,
      wset.completed, wset.is_failure
    FROM workout_sessions session
    LEFT JOIN workout_exercises we ON we.session_id = session.id
    LEFT JOIN exercises e ON e.id = we.exercise_id
    LEFT JOIN workout_sets wset ON wset.workout_exercise_id = we.id
    WHERE session.id = (
      SELECT id FROM workout_sessions WHERE status = 'active' ORDER BY started_at DESC LIMIT 1
    )
    ORDER BY session.started_at DESC, we.position, wset.set_number
  `).all<ActiveWorkoutSetRow>()

  const first = result.results[0]
  if (!first) return null

  const exercises = new Map<string, {
    blockId: string
    exerciseId: string
    exerciseName: string
    notes: string
    sets: Array<{
      setNumber: number
      weight: number | null
      unit: 'kg' | 'lb' | 'plates'
      reps: number | null
      rir: number | null
      completed: boolean
      isFailure: boolean
    }>
  }>()

  for (const row of result.results) {
    if (!row.workout_exercise_id || !row.block_id || !row.exercise_id || !row.exercise_name) continue
    let exercise = exercises.get(row.workout_exercise_id)
    if (!exercise) {
      exercise = {
        blockId: row.block_id,
        exerciseId: row.exercise_id,
        exerciseName: row.exercise_name,
        notes: row.notes ?? '',
        sets: [],
      }
      exercises.set(row.workout_exercise_id, exercise)
    }
    if (row.set_number && row.unit) {
      exercise.sets.push({
        setNumber: row.set_number,
        weight: row.weight,
        unit: row.unit,
        reps: row.reps,
        rir: row.rir,
        completed: Boolean(row.completed),
        isFailure: Boolean(row.is_failure),
      })
    }
  }

  return {
    id: first.session_id,
    routineId: first.routine_id,
    startedAt: first.started_at,
    exercises: Array.from(exercises.values()),
  }
}

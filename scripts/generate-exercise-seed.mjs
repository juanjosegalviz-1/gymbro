import { mkdir, writeFile } from 'node:fs/promises'
import { routines } from './user-routine.mjs'

const DATASET_URL = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json'
const IMAGE_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'

const sql = (value) => {
  if (value === null || value === undefined) return 'NULL'
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'NULL'
  return `'${String(value).replaceAll("'", "''")}'`
}

const json = (value) => sql(JSON.stringify(value ?? []))

const slugify = (value) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/(^-|-$)/g, '')

const response = await fetch(DATASET_URL)
if (!response.ok) throw new Error(`Exercise dataset download failed: ${response.status}`)
const catalog = await response.json()

const catalogSql = [
  '-- Generated from yuhonas/free-exercise-db (Unlicense).',
  `-- Source: ${DATASET_URL}`,
]

for (const exercise of catalog) {
  const image = exercise.images?.[0] ? `${IMAGE_BASE}${exercise.images[0]}` : null
  catalogSql.push(
    `INSERT OR IGNORE INTO exercises (id, slug, name, category, primary_muscles, secondary_muscles, equipment, instructions, image_url, license_name, license_url, source) VALUES (${sql(`catalog_${slugify(exercise.id)}`)}, ${sql(`catalog-${slugify(exercise.id)}`)}, ${sql(exercise.name)}, ${sql(exercise.category)}, ${json(exercise.primaryMuscles)}, ${json(exercise.secondaryMuscles)}, ${json(exercise.equipment ? [exercise.equipment] : [])}, ${json(exercise.instructions)}, ${sql(image)}, 'Unlicense', 'https://github.com/yuhonas/free-exercise-db/blob/main/LICENSE.md', 'free-exercise-db');`,
  )
}

const findImage = (search) => {
  const terms = search.toLowerCase().split(/\s+/).filter(Boolean)
  const ranked = catalog
    .map((exercise) => {
      const name = exercise.name.toLowerCase()
      const score = terms.reduce((total, term) => total + (name.includes(term) ? 1 : 0), 0)
      return { exercise, score }
    })
    .sort((a, b) => b.score - a.score)
  const match = ranked[0]?.score > 0 ? ranked[0].exercise : null
  return match?.images?.[0] ? `${IMAGE_BASE}${match.images[0]}` : null
}

const routineSql = ['-- Generated personal GYMBRO routines and baseline sets.']
let exercisePosition = 0

for (const [routineIndex, routine] of routines.entries()) {
  routineSql.push(`INSERT INTO routine_templates (id, name, description, position) VALUES (${sql(routine.id)}, ${sql(routine.name)}, ${sql(routine.description)}, ${routineIndex + 1});`)

  for (const [blockIndex, block] of routine.blocks.entries()) {
    const blockId = `${routine.id}_block_${blockIndex + 1}`
    routineSql.push(`INSERT INTO routine_blocks (id, routine_id, position, label, muscle_group) VALUES (${sql(blockId)}, ${sql(routine.id)}, ${blockIndex + 1}, ${sql(block.label)}, ${sql(block.muscle)});`)

    for (const [optionIndex, option] of block.options.entries()) {
      const exerciseId = `user_${slugify(option.name)}`
      const image = findImage(option.search)
      routineSql.push(`INSERT OR IGNORE INTO exercises (id, slug, name, name_es, category, primary_muscles, equipment, instructions, image_url, license_name, license_url, source) VALUES (${sql(exerciseId)}, ${sql(slugify(exerciseId))}, ${sql(option.name)}, ${sql(option.name)}, 'strength', ${json([block.muscle])}, '[]', ${json([])}, ${sql(image)}, 'Unlicense', 'https://github.com/yuhonas/free-exercise-db/blob/main/LICENSE.md', 'personal-routine');`)
      routineSql.push(`INSERT INTO routine_block_options (id, block_id, exercise_id, position, default_sets, notes) VALUES (${sql(`${blockId}_option_${optionIndex + 1}`)}, ${sql(blockId)}, ${sql(exerciseId)}, ${optionIndex + 1}, ${option.defaultSets ?? Math.max(option.sets.length, 1)}, ${sql(option.notes ?? '')});`)
    }
  }

  const sessionId = `baseline_${routine.id}`
  const completedAt = `2026-06-11T${String(17 + routineIndex).padStart(2, '0')}:00:00.000Z`
  routineSql.push(`INSERT INTO workout_sessions (id, routine_id, started_at, completed_at, status, notes) VALUES (${sql(sessionId)}, ${sql(routine.id)}, ${sql(completedAt)}, ${sql(completedAt)}, 'completed', 'Rutina inicial importada desde las notas del usuario.');`)

  for (const [blockIndex, block] of routine.blocks.entries()) {
    const option = block.options[0]
    const exerciseId = `user_${slugify(option.name)}`
    const workoutExerciseId = `${sessionId}_exercise_${++exercisePosition}`
    routineSql.push(`INSERT INTO workout_exercises (id, session_id, block_id, exercise_id, position, notes) VALUES (${sql(workoutExerciseId)}, ${sql(sessionId)}, ${sql(`${routine.id}_block_${blockIndex + 1}`)}, ${sql(exerciseId)}, ${blockIndex + 1}, ${sql(option.notes ?? '')});`)
    option.sets.forEach((set, setIndex) => {
      routineSql.push(`INSERT INTO workout_sets (id, workout_exercise_id, set_number, weight, unit, reps, is_failure, completed) VALUES (${sql(`${workoutExerciseId}_set_${setIndex + 1}`)}, ${sql(workoutExerciseId)}, ${setIndex + 1}, ${sql(set.weight)}, ${sql(set.unit)}, ${sql(set.reps)}, ${option.notes?.toLowerCase().includes('fallo') && setIndex === option.sets.length - 1 ? 1 : 0}, ${set.weight !== null || set.reps !== null ? 1 : 0});`)
    })
  }
}

await mkdir(new URL('../migrations/', import.meta.url), { recursive: true })
await writeFile(new URL('../migrations/0002_catalog.sql', import.meta.url), `${catalogSql.join('\n')}\n`)
await writeFile(new URL('../migrations/0003_user_routines.sql', import.meta.url), `${routineSql.join('\n')}\n`)

console.log(`Generated ${catalog.length} catalog exercises and ${routines.length} personal routines.`)

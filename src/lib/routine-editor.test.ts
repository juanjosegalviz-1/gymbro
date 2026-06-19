import { describe, expect, it } from 'vitest'

import { moveRoutineExercise, routineToEditorExercises } from './routine-editor'
import type { Routine } from '../types'

const routine: Routine = {
  id: 'push',
  name: 'Push',
  description: 'Pecho y triceps',
  blocks: [
    { id: 'b1', position: 1, label: 'Press', selectionMode: 'single', options: [{ exerciseId: 'bench', exerciseName: 'Press banca', defaultSets: 3, notes: 'pesado' }] },
    { id: 'b2', position: 2, label: 'Triceps', selectionMode: 'single', options: [{ exerciseId: 'pushdown', exerciseName: 'Extension', defaultSets: 2 }] },
  ],
}

describe('routine editor', () => {
  it('loads existing routine exercises in block order', () => {
    expect(routineToEditorExercises(routine)).toEqual([
      { exerciseId: 'bench', name: 'Press banca', sets: 3, notes: 'pesado' },
      { exerciseId: 'pushdown', name: 'Extension', sets: 2, notes: '' },
    ])
  })

  it('moves an exercise without mutating the original array', () => {
    const original = routineToEditorExercises(routine)
    const moved = moveRoutineExercise(original, 1, -1)

    expect(moved.map((exercise) => exercise.exerciseId)).toEqual(['pushdown', 'bench'])
    expect(original.map((exercise) => exercise.exerciseId)).toEqual(['bench', 'pushdown'])
  })
})

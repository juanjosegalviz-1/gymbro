import { describe, expect, it } from 'vitest'

import { createWorkoutDraft, formatElapsedTime, restoreWorkoutDraft, selectBlockExercise } from './workout'
import type { Routine } from '../types'

const routine: Routine = {
  id: 'push',
  name: 'Push',
  description: 'Pecho, hombro y triceps',
  blocks: [
    {
      id: 'press-primary',
      position: 1,
      label: 'Press principal',
      selectionMode: 'single',
      options: [
        { exerciseId: 'bench', exerciseName: 'Press banca', defaultSets: 3 },
        { exerciseId: 'incline', exerciseName: 'Press inclinado', defaultSets: 3 },
      ],
    },
  ],
}

describe('workout alternatives', () => {
  it('starts each block with only its first option selected', () => {
    const draft = createWorkoutDraft(routine)

    expect(draft.exercises).toHaveLength(1)
    expect(draft.exercises[0].exerciseId).toBe('bench')
    expect(draft.exercises[0].sets).toHaveLength(3)
  })

  it('replaces an alternative instead of adding a second exercise from the block', () => {
    const draft = createWorkoutDraft(routine)
    const changed = selectBlockExercise(draft, routine.blocks[0], 'incline')

    expect(changed.exercises).toHaveLength(1)
    expect(changed.exercises[0].exerciseId).toBe('incline')
  })
})

describe('persistent workouts', () => {
  it('formats elapsed time from the persisted server start', () => {
    expect(formatElapsedTime('2026-06-12T10:00:00.000Z', new Date('2026-06-12T11:02:03.000Z'))).toBe('01:02:03')
  })

  it('rebuilds a saved workout draft from the server response', () => {
    const restored = restoreWorkoutDraft(routine, {
      id: 'session-1',
      routineId: 'push',
      startedAt: '2026-06-12T10:00:00.000Z',
      exercises: [{
        blockId: 'press-primary',
        exerciseId: 'incline',
        exerciseName: 'Press inclinado',
        notes: 'controlado',
        sets: [{ setNumber: 1, weight: 100, unit: 'kg', reps: 8, rir: 1, completed: true, isFailure: false }],
      }],
    })

    expect(restored.sessionId).toBe('session-1')
    expect(restored.exercises[0].exerciseId).toBe('incline')
    expect(restored.exercises[0].sets[0].weight).toBe(100)
  })
})

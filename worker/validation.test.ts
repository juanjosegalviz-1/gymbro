import { describe, expect, it } from 'vitest'

import { exerciseCreateSchema, routineCreateSchema, routineUpdateSchema, workoutSaveSchema } from './validation'

describe('workout save validation', () => {
  it('accepts completed sets with supported load units', () => {
    const result = workoutSaveSchema.safeParse({
      exercises: [
        {
          blockId: 'press-primary',
          exerciseId: 'bench',
          notes: '',
          sets: [{ setNumber: 1, weight: 100, unit: 'kg', reps: 10, rir: 1, completed: true }],
        },
      ],
    })

    expect(result.success).toBe(true)
  })

  it('rejects negative loads and unsupported units', () => {
    const result = workoutSaveSchema.safeParse({
      exercises: [
        {
          blockId: 'press-primary',
          exerciseId: 'bench',
          sets: [{ setNumber: 1, weight: -10, unit: 'stone', reps: 10, completed: true }],
        },
      ],
    })

    expect(result.success).toBe(false)
  })
})

describe('custom content validation', () => {
  it('accepts a custom exercise with an optional image', () => {
    expect(exerciseCreateSchema.safeParse({
      name: 'Remo especial',
      muscleGroup: 'espalda',
      equipment: 'maquina',
      imageUrl: 'https://example.com/remo.jpg',
      instructions: 'Mantener la espalda estable.',
    }).success).toBe(true)
  })

  it('rejects routines without exercises and invalid set counts', () => {
    expect(routineCreateSchema.safeParse({ name: 'Dia extra', exercises: [] }).success).toBe(false)
    expect(routineCreateSchema.safeParse({
      name: 'Dia extra',
      exercises: [{ exerciseId: 'remo', sets: 0 }],
    }).success).toBe(false)
  })

  it('rejects an empty routine update', () => {
    expect(routineUpdateSchema.safeParse({ name: 'Push', description: '', exercises: [] }).success).toBe(false)
  })
})

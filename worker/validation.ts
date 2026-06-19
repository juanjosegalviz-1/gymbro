import { z } from 'zod'

export const workoutSetSchema = z.object({
  setNumber: z.number().int().positive(),
  weight: z.number().min(0).nullable(),
  unit: z.enum(['kg', 'lb', 'plates']),
  reps: z.number().int().min(0).max(1000).nullable(),
  rir: z.number().min(0).max(10).nullable().optional(),
  completed: z.boolean(),
  isFailure: z.boolean().optional(),
})

export const workoutExerciseSchema = z.object({
  blockId: z.string().min(1),
  exerciseId: z.string().min(1),
  notes: z.string().max(1000).optional().default(''),
  sets: z.array(workoutSetSchema).min(1).max(20),
})

export const workoutSaveSchema = z.object({
  exercises: z.array(workoutExerciseSchema).min(1).max(100),
})

export const workoutStartSchema = z.object({
  routineId: z.string().min(1),
})

const optionalUrl = z.union([z.literal(''), z.string().url().max(2000)]).optional().default('')

export const exerciseCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  muscleGroup: z.string().trim().min(2).max(80),
  equipment: z.string().trim().max(120).optional().default(''),
  imageUrl: optionalUrl,
  instructions: z.string().trim().max(2000).optional().default(''),
})

export const routineUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional().default(''),
  exercises: z.array(z.object({
    exerciseId: z.string().min(1),
    sets: z.number().int().min(1).max(20),
    notes: z.string().trim().max(500).optional().default(''),
  })).min(1).max(50),
})

export const routineCreateSchema = routineUpdateSchema

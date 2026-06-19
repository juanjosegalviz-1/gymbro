export type LoadUnit = 'kg' | 'lb' | 'plates'

export interface Exercise {
  id: string
  name: string
  nameEs?: string | null
  category?: string | null
  primaryMuscles: string[]
  secondaryMuscles: string[]
  equipment: string[]
  instructions: string[]
  imageUrl?: string | null
  licenseName?: string | null
  licenseUrl?: string | null
  licenseAuthor?: string | null
}

export interface RoutineOption {
  exerciseId: string
  exerciseName: string
  imageUrl?: string | null
  defaultSets: number
  notes?: string | null
}

export interface RoutineBlock {
  id: string
  position: number
  label: string
  muscleGroup?: string | null
  selectionMode: 'single'
  options: RoutineOption[]
}

export interface Routine {
  id: string
  name: string
  description: string
  blocks: RoutineBlock[]
}

export interface WorkoutSetDraft {
  setNumber: number
  weight: number | null
  unit: LoadUnit
  reps: number | null
  rir: number | null
  completed: boolean
  isFailure?: boolean
}

export interface WorkoutExerciseDraft {
  blockId: string
  exerciseId: string
  exerciseName: string
  notes: string
  sets: WorkoutSetDraft[]
}

export interface WorkoutDraft {
  routineId: string
  sessionId?: string
  startedAt: string
  exercises: WorkoutExerciseDraft[]
}

export interface ActiveWorkout {
  id: string
  routineId: string
  startedAt: string
  exercises: WorkoutExerciseDraft[]
}

export interface ExerciseCreateInput {
  name: string
  muscleGroup: string
  equipment: string
  imageUrl: string
  instructions: string
}

export interface RoutineCreateInput {
  name: string
  description: string
  exercises: Array<{ exerciseId: string; sets: number; notes: string }>
}

export interface RoutineEditorExercise {
  exerciseId: string
  name: string
  sets: number
  notes: string
}

export interface DashboardData {
  routines: Routine[]
  recentWorkouts: Array<{
    id: string
    routineName: string
    completedAt: string
    totalSets: number
    volumeKg: number
  }>
  records: Array<{
    exerciseId: string
    exerciseName: string
    weightKg: number
    reps: number
    estimatedOneRepMaxKg: number
  }>
  weeklyVolume: Array<{ week: string; volumeKg: number; sets: number }>
  activeWorkout?: {
    id: string
    routine_id: string
    started_at: string
  } | null
}

export interface ProgressSetRecord {
  completed_at: string
  weight: number
  unit: LoadUnit
  reps: number
  rir: number | null
  is_failure: number
}

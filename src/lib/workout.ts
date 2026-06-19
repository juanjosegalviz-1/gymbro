import type {
  LoadUnit,
  Routine,
  RoutineBlock,
  RoutineOption,
  ActiveWorkout,
  WorkoutDraft,
  WorkoutExerciseDraft,
} from '../types'

function blankSets(count: number, unit: LoadUnit = 'kg') {
  return Array.from({ length: count }, (_, index) => ({
    setNumber: index + 1,
    weight: null,
    unit,
    reps: null,
    rir: null,
    completed: false,
  }))
}

function draftExercise(blockId: string, option: RoutineOption): WorkoutExerciseDraft {
  return {
    blockId,
    exerciseId: option.exerciseId,
    exerciseName: option.exerciseName,
    notes: option.notes ?? '',
    sets: blankSets(option.defaultSets),
  }
}

export function createWorkoutDraft(routine: Routine): WorkoutDraft {
  return {
    routineId: routine.id,
    startedAt: new Date().toISOString(),
    exercises: routine.blocks
      .filter((block) => block.options.length > 0)
      .map((block) => draftExercise(block.id, block.options[0])),
  }
}

export function selectBlockExercise(
  draft: WorkoutDraft,
  block: RoutineBlock,
  exerciseId: string,
): WorkoutDraft {
  const option = block.options.find((candidate) => candidate.exerciseId === exerciseId)
  if (!option) return draft

  const previous = draft.exercises.find((exercise) => exercise.blockId === block.id)
  const replacement = draftExercise(block.id, option)

  if (previous && previous.sets.length === replacement.sets.length) {
    replacement.sets = previous.sets.map((set) => ({ ...set, completed: false }))
  }

  return {
    ...draft,
    exercises: draft.exercises.map((exercise) =>
      exercise.blockId === block.id ? replacement : exercise,
    ),
  }
}

export function formatElapsedTime(startedAt: string, now = new Date()): string {
  const elapsed = Math.max(0, Math.floor((now.getTime() - new Date(startedAt).getTime()) / 1000))
  const hours = Math.floor(elapsed / 3600)
  const minutes = Math.floor((elapsed % 3600) / 60)
  const seconds = elapsed % 60
  return [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':')
}

export function restoreWorkoutDraft(routine: Routine, active: ActiveWorkout): WorkoutDraft {
  const fresh = createWorkoutDraft(routine)
  const savedByBlock = new Map(active.exercises.map((exercise) => [exercise.blockId, exercise]))
  return {
    ...fresh,
    sessionId: active.id,
    startedAt: active.startedAt,
    exercises: fresh.exercises.map((exercise) => savedByBlock.get(exercise.blockId) ?? exercise),
  }
}

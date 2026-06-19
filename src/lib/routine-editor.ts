import type { Routine, RoutineEditorExercise } from '../types'

export function routineToEditorExercises(routine: Routine): RoutineEditorExercise[] {
  return routine.blocks
    .toSorted((left, right) => left.position - right.position)
    .flatMap((block) => {
      const option = block.options[0]
      return option ? [{
        exerciseId: option.exerciseId,
        name: option.exerciseName,
        sets: option.defaultSets,
        notes: option.notes ?? '',
      }] : []
    })
}

export function moveRoutineExercise(
  exercises: RoutineEditorExercise[],
  index: number,
  direction: -1 | 1,
): RoutineEditorExercise[] {
  const target = index + direction
  if (target < 0 || target >= exercises.length) return exercises
  const moved = [...exercises]
  const [exercise] = moved.splice(index, 1)
  moved.splice(target, 0, exercise)
  return moved
}

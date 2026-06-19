-- Correct the initial press incline history: the third 100 kg x 10 set belongs to Smith.
DELETE FROM workout_sets WHERE id = 'baseline_push_exercise_1_set_3';

-- Keep three planned sets for the exercise even though only two historical sets had values.
UPDATE routine_block_options SET default_sets = 3 WHERE id = 'push_block_1_option_1';

-- Alternative histories use block_id NULL so the imported session can retain all past
-- alternatives without violating the one-exercise-per-block rule for active workouts.
INSERT INTO workout_exercises (id, session_id, block_id, exercise_id, position, notes) VALUES
  ('baseline_push_alt_incline_dumbbell', 'baseline_push', NULL, 'user_press-inclinado-con-mancuernas', 101, ''),
  ('baseline_push_alt_incline_machine', 'baseline_push', NULL, 'user_press-inclinado-en-maquina', 102, ''),
  ('baseline_push_alt_incline_smith', 'baseline_push', NULL, 'user_press-inclinado-en-smith', 103, ''),
  ('baseline_push_alt_bench', 'baseline_push', NULL, 'user_press-banca', 104, ''),
  ('baseline_push_alt_decline_machine', 'baseline_push', NULL, 'user_chest-press-maquina-declinada', 105, ''),
  ('baseline_push_alt_triceps_unilateral', 'baseline_push', NULL, 'user_extension-de-triceps-unilateral', 106, ''),
  ('baseline_push_alt_overhead_unilateral', 'baseline_push', NULL, 'user_extension-unilateral-tras-nuca', 107, ''),
  ('baseline_push_alt_jm_machine', 'baseline_push', NULL, 'user_press-jm-en-maquina', 108, ''),
  ('baseline_push_alt_lateral_dumbbell', 'baseline_push', NULL, 'user_elevaciones-laterales-con-mancuernas', 109, ''),
  ('baseline_push_alt_shoulder_dumbbell', 'baseline_push', NULL, 'user_press-de-hombro-con-mancuernas', 110, '');

INSERT INTO workout_sets (id, workout_exercise_id, set_number, weight, unit, reps, completed) VALUES
  ('baseline_push_alt_incline_dumbbell_1', 'baseline_push_alt_incline_dumbbell', 1, 50, 'kg', 10, 1),
  ('baseline_push_alt_incline_dumbbell_2', 'baseline_push_alt_incline_dumbbell', 2, 50, 'kg', 8, 1),

  ('baseline_push_alt_incline_machine_1', 'baseline_push_alt_incline_machine', 1, 3, 'plates', 12, 1),
  ('baseline_push_alt_incline_machine_2', 'baseline_push_alt_incline_machine', 2, 3, 'plates', 8, 1),
  ('baseline_push_alt_incline_machine_3', 'baseline_push_alt_incline_machine', 3, 2.5, 'plates', NULL, 1),

  ('baseline_push_alt_incline_smith_1', 'baseline_push_alt_incline_smith', 1, 110, 'kg', 12, 1),
  ('baseline_push_alt_incline_smith_2', 'baseline_push_alt_incline_smith', 2, 110, 'kg', 8, 1),
  ('baseline_push_alt_incline_smith_3', 'baseline_push_alt_incline_smith', 3, 100, 'kg', 10, 1),

  ('baseline_push_alt_bench_1', 'baseline_push_alt_bench', 1, 160, 'kg', 6, 1),
  ('baseline_push_alt_bench_2', 'baseline_push_alt_bench', 2, 150, 'kg', 6, 1),
  ('baseline_push_alt_bench_3', 'baseline_push_alt_bench', 3, 140, 'kg', 12, 1),

  ('baseline_push_alt_decline_machine_1', 'baseline_push_alt_decline_machine', 1, 220, 'lb', 12, 1),
  ('baseline_push_alt_decline_machine_2', 'baseline_push_alt_decline_machine', 2, 220, 'lb', NULL, 1),

  ('baseline_push_alt_triceps_unilateral_1', 'baseline_push_alt_triceps_unilateral', 1, 62.5, 'lb', 12, 1),
  ('baseline_push_alt_triceps_unilateral_2', 'baseline_push_alt_triceps_unilateral', 2, 62.5, 'lb', 8, 1),

  ('baseline_push_alt_overhead_unilateral_1', 'baseline_push_alt_overhead_unilateral', 1, 37, 'lb', 6, 1),
  ('baseline_push_alt_overhead_unilateral_2', 'baseline_push_alt_overhead_unilateral', 2, 32, 'lb', 10, 1),

  ('baseline_push_alt_jm_machine_1', 'baseline_push_alt_jm_machine', 1, 170, 'lb', 12, 1),

  ('baseline_push_alt_lateral_dumbbell_1', 'baseline_push_alt_lateral_dumbbell', 1, 20, 'kg', 10, 1),
  ('baseline_push_alt_lateral_dumbbell_2', 'baseline_push_alt_lateral_dumbbell', 2, 14, 'kg', NULL, 1),

  ('baseline_push_alt_shoulder_dumbbell_1', 'baseline_push_alt_shoulder_dumbbell', 1, 40, 'kg', 12, 1),
  ('baseline_push_alt_shoulder_dumbbell_2', 'baseline_push_alt_shoulder_dumbbell', 2, 40, 'kg', 10, 1);

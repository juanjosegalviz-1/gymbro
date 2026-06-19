-- Correct the mixed unit exactly as supplied: 62 lb x 12, then 62 kg x 8.
UPDATE workout_sets
SET unit = 'kg'
WHERE id = 'baseline_pull_exercise_17_set_2';

-- Add previous records for the alternatives that were not selected as the
-- first option in each imported Pull block. Posteriores en cable is omitted
-- because the supplied routine did not include a weight or repetition value.
INSERT INTO workout_exercises (id, session_id, block_id, exercise_id, position, notes) VALUES
  ('baseline_pull_alt_row_machine', 'baseline_pull', NULL, 'user_remo-en-maquina', 201, ''),
  ('baseline_pull_alt_biceps_machine', 'baseline_pull', NULL, 'user_maquina-de-biceps', 202, ''),
  ('baseline_pull_alt_ez_curl', 'baseline_pull', NULL, 'user_curl-con-barra-z', 203, ''),
  ('baseline_pull_alt_pronated_cable', 'baseline_pull', NULL, 'user_curl-prono-unilateral-en-polea', 204, ''),
  ('baseline_pull_alt_reverse_cable', 'baseline_pull', NULL, 'user_curl-inverso-unilateral-en-polea', 205, '');

INSERT INTO workout_sets (id, workout_exercise_id, set_number, weight, unit, reps, completed) VALUES
  ('baseline_pull_alt_row_machine_1', 'baseline_pull_alt_row_machine', 1, 190, 'lb', 10, 1),
  ('baseline_pull_alt_row_machine_2', 'baseline_pull_alt_row_machine', 2, 199, 'lb', 8, 1),

  ('baseline_pull_alt_biceps_machine_1', 'baseline_pull_alt_biceps_machine', 1, 140, 'lb', 10, 1),
  ('baseline_pull_alt_biceps_machine_2', 'baseline_pull_alt_biceps_machine', 2, 140, 'lb', 8, 1),

  ('baseline_pull_alt_ez_curl_1', 'baseline_pull_alt_ez_curl', 1, 60, 'kg', 6, 1),
  ('baseline_pull_alt_ez_curl_2', 'baseline_pull_alt_ez_curl', 2, 50, 'kg', 10, 1),

  ('baseline_pull_alt_pronated_cable_1', 'baseline_pull_alt_pronated_cable', 1, 52.5, 'lb', 14, 1),
  ('baseline_pull_alt_pronated_cable_2', 'baseline_pull_alt_pronated_cable', 2, 52.5, 'lb', 10, 1),

  ('baseline_pull_alt_reverse_cable_1', 'baseline_pull_alt_reverse_cable', 1, 27, 'lb', 8, 1),
  ('baseline_pull_alt_reverse_cable_2', 'baseline_pull_alt_reverse_cable', 2, 23, 'kg', NULL, 1);

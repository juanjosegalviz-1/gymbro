-- The routine plans three lying leg curl sets, but only two completed results
-- were supplied. Remove the previously inferred third historical set.
DELETE FROM workout_sets
WHERE id = 'baseline_legs_exercise_20_set_3';

-- Add completed records for the alternatives that were not selected as the
-- first option in the imported Legs blocks.
INSERT INTO workout_exercises (id, session_id, block_id, exercise_id, position, notes) VALUES
  ('baseline_legs_alt_seated_curl', 'baseline_legs', NULL, 'user_curl-femoral-sentado', 201, ''),
  ('baseline_legs_alt_hack_squat', 'baseline_legs', NULL, 'user_hack-squat', 202, ''),
  ('baseline_legs_alt_leg_press', 'baseline_legs', NULL, 'user_prensa-de-piernas', 203, '');

INSERT INTO workout_sets (id, workout_exercise_id, set_number, weight, unit, reps, completed) VALUES
  ('baseline_legs_alt_seated_curl_1', 'baseline_legs_alt_seated_curl', 1, 130, 'lb', 8, 1),
  ('baseline_legs_alt_seated_curl_2', 'baseline_legs_alt_seated_curl', 2, 120, 'lb', 8, 1),

  ('baseline_legs_alt_hack_squat_1', 'baseline_legs_alt_hack_squat', 1, 120, 'kg', 10, 1),
  ('baseline_legs_alt_hack_squat_2', 'baseline_legs_alt_hack_squat', 2, 120, 'kg', 8, 1),
  ('baseline_legs_alt_hack_squat_3', 'baseline_legs_alt_hack_squat', 3, 100, 'kg', 12, 1),

  ('baseline_legs_alt_leg_press_1', 'baseline_legs_alt_leg_press', 1, 6, 'plates', 14, 1),
  ('baseline_legs_alt_leg_press_2', 'baseline_legs_alt_leg_press', 2, 6, 'plates', 10, 1);

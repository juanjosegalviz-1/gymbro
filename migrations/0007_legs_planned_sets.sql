-- Keep all three supplied historical ab-crunch results, but configure future
-- workouts for the two planned sets stated in the routine.
UPDATE routine_block_options
SET default_sets = 2
WHERE id = 'legs_block_9_option_1';

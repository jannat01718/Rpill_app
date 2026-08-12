BEGIN;

-- The verified factory creates a 60-day linear vault. Earlier projector
-- versions recorded 365 days in PostgreSQL even though the contract remained
-- authoritative at 60 days.
UPDATE creator_vesting_schedules
SET vesting_end = vesting_start + interval '60 days', updated_at = now()
WHERE vesting_end <> vesting_start + interval '60 days';

COMMIT;

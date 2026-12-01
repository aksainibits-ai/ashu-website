-- Performance and RLS policy hardening based on the Supabase advisors.
-- Existing private tables intentionally remain RLS-enabled with no client policies:
-- access is restricted to server-side service_role routes after server authorization.

CREATE INDEX IF NOT EXISTS admin_audit_log_actor_id_idx
  ON public.admin_audit_log (actor_id);
CREATE INDEX IF NOT EXISTS ai_knowledge_entries_created_by_idx
  ON public.ai_knowledge_entries (created_by);
CREATE INDEX IF NOT EXISTS ai_knowledge_entries_updated_by_idx
  ON public.ai_knowledge_entries (updated_by);
CREATE INDEX IF NOT EXISTS ai_question_reviews_matched_entry_id_idx
  ON public.ai_question_reviews (matched_entry_id);
CREATE INDEX IF NOT EXISTS appointment_events_actor_id_idx
  ON public.appointment_events (actor_id);
CREATE INDEX IF NOT EXISTS appointment_slots_created_by_idx
  ON public.appointment_slots (created_by);
CREATE INDEX IF NOT EXISTS client_records_created_by_idx
  ON public.client_records (created_by);

-- Avoid evaluating two permissive SELECT policies for authenticated users.
-- Anonymous visitors can still read only future, available slots.
-- Authenticated staff can additionally read all slots for office management.
DROP POLICY IF EXISTS "advocates can read all appointment slots"
  ON public.appointment_slots;
DROP POLICY IF EXISTS "public can read available appointment slots"
  ON public.appointment_slots;

CREATE POLICY "public can read available appointment slots"
  ON public.appointment_slots
  FOR SELECT
  TO anon
  USING (is_available = true AND starts_at > now());

CREATE POLICY "authenticated can read available slots or staff slots"
  ON public.appointment_slots
  FOR SELECT
  TO authenticated
  USING (
    (is_available = true AND starts_at > now())
    OR EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = (SELECT auth.uid())
        AND p.role IN ('owner', 'advocate')
    )
  );

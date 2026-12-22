-- Fix production intake RPCs: current_time is a PostgreSQL special value, not a PL/pgSQL timestamp variable.
-- Use v_now for timestamp comparisons and inserts in both public intake functions.
CREATE OR REPLACE FUNCTION public.submit_enquiry(
  p_name text,
  p_phone text,
  p_email text,
  p_category text,
  p_message text,
  p_consent boolean,
  p_client_key text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
  new_id uuid;
  current_count integer;
  v_now timestamptz := pg_catalog.clock_timestamp();
BEGIN
  IF p_consent IS DISTINCT FROM true
     OR p_name IS NULL OR char_length(btrim(p_name)) NOT BETWEEN 2 AND 100
     OR p_phone IS NULL OR p_phone !~ '^[+0-9() .-]{7,24}$'
     OR (p_email IS NOT NULL AND (char_length(p_email) > 254 OR p_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'))
     OR (p_category IS NOT NULL AND char_length(p_category) > 80)
     OR p_message IS NULL OR char_length(btrim(p_message)) NOT BETWEEN 10 AND 1500
     OR p_client_key IS NULL OR p_client_key !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'Invalid enquiry submission' USING errcode = '22023';
  END IF;

  INSERT INTO private.appointment_request_limits(client_key, window_started_at, request_count, updated_at)
  VALUES (p_client_key, v_now, 1, v_now)
  ON CONFLICT (client_key) DO UPDATE SET
    request_count = CASE
      WHEN private.appointment_request_limits.window_started_at <= v_now - interval '1 hour' THEN 1
      ELSE private.appointment_request_limits.request_count + 1
    END,
    window_started_at = CASE
      WHEN private.appointment_request_limits.window_started_at <= v_now - interval '1 hour' THEN v_now
      ELSE private.appointment_request_limits.window_started_at
    END,
    updated_at = v_now
  RETURNING request_count INTO current_count;

  IF current_count > 3 THEN
    RAISE EXCEPTION 'Enquiry request limit reached' USING errcode = 'P0001';
  END IF;

  INSERT INTO public.enquiries(name, phone, email, category, message, consent_at, retention_until)
  VALUES (
    btrim(p_name), btrim(p_phone),
    nullif(btrim(coalesce(p_email, '')), ''),
    nullif(btrim(coalesce(p_category, '')), ''),
    btrim(p_message), v_now, v_now + interval '90 days'
  )
  RETURNING id INTO new_id;

  RETURN new_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.request_appointment(
  p_slot_id uuid,
  p_name text,
  p_phone text,
  p_email text,
  p_mode text,
  p_language text,
  p_consent boolean,
  p_client_key text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
  selected_slot public.appointment_slots%rowtype;
  new_id uuid;
  current_count integer;
  v_now timestamptz := pg_catalog.clock_timestamp();
BEGIN
  IF p_consent IS DISTINCT FROM true
     OR p_name IS NULL OR char_length(btrim(p_name)) NOT BETWEEN 2 AND 100
     OR p_phone IS NULL OR p_phone !~ '^[+0-9() .-]{7,24}$'
     OR (p_email IS NOT NULL AND (char_length(p_email) > 254 OR p_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'))
     OR p_mode NOT IN ('in_person', 'online')
     OR p_language NOT IN ('en', 'hi')
     OR p_client_key IS NULL OR p_client_key !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'Invalid appointment request' USING errcode = '22023';
  END IF;

  INSERT INTO private.appointment_request_limits(client_key, window_started_at, request_count, updated_at)
  VALUES (p_client_key, v_now, 1, v_now)
  ON CONFLICT (client_key) DO UPDATE SET
    request_count = CASE
      WHEN private.appointment_request_limits.window_started_at <= v_now - interval '1 hour' THEN 1
      ELSE private.appointment_request_limits.request_count + 1
    END,
    window_started_at = CASE
      WHEN private.appointment_request_limits.window_started_at <= v_now - interval '1 hour' THEN v_now
      ELSE private.appointment_request_limits.window_started_at
    END,
    updated_at = v_now
  RETURNING request_count INTO current_count;

  IF current_count > 3 THEN
    RAISE EXCEPTION 'Appointment request limit reached' USING errcode = 'P0001';
  END IF;

  SELECT * INTO selected_slot
  FROM public.appointment_slots
  WHERE id = p_slot_id AND is_available = true AND starts_at > v_now
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'This appointment slot is no longer available' USING errcode = 'P0001';
  END IF;

  IF (selected_slot.starts_at AT TIME ZONE 'Asia/Kolkata')::time < time '15:00'
     OR (selected_slot.starts_at AT TIME ZONE 'Asia/Kolkata')::time >= time '19:00'
     OR selected_slot.ends_at - selected_slot.starts_at <> interval '30 minutes' THEN
    RAISE EXCEPTION 'This appointment slot is outside office hours' USING errcode = 'P0001';
  END IF;

  INSERT INTO public.appointments(
    slot_id, name, phone, email, consultation_mode, language, consent_at, retention_until
  )
  VALUES (
    p_slot_id, btrim(p_name), btrim(p_phone),
    nullif(btrim(coalesce(p_email, '')), ''),
    p_mode, p_language, v_now, v_now + interval '90 days'
  )
  RETURNING id INTO new_id;

  UPDATE public.appointment_slots SET is_available = false WHERE id = p_slot_id;

  INSERT INTO public.appointment_events(appointment_id, event_type, metadata)
  VALUES (new_id, 'appointment.requested', jsonb_build_object('consultation_mode', p_mode, 'language', p_language));

  RETURN new_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_enquiry(text, text, text, text, text, boolean, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_enquiry(text, text, text, text, text, boolean, text) TO service_role;
REVOKE ALL ON FUNCTION public.request_appointment(uuid, text, text, text, text, text, boolean, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.request_appointment(uuid, text, text, text, text, text, boolean, text) TO service_role;

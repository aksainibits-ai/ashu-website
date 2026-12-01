-- Enforce the agreed 3:00 pm–7:00 pm India-time, 30-minute appointment policy.
-- Existing future slots outside the policy are hidden from public availability.
update public.appointment_slots
set is_available = false
where is_available = true
  and starts_at > clock_timestamp()
  and (
    (starts_at at time zone 'Asia/Kolkata')::time < time '15:00'
    or (starts_at at time zone 'Asia/Kolkata')::time >= time '19:00'
    or ends_at - starts_at <> interval '30 minutes'
  );

create or replace function public.request_appointment(
  p_slot_id uuid,
  p_name text,
  p_phone text,
  p_email text,
  p_mode text,
  p_language text,
  p_consent boolean,
  p_client_key text
)
returns uuid
language plpgsql
security definer
set search_path to 'pg_catalog', 'public'
as $function$
declare
  selected_slot public.appointment_slots%rowtype;
  new_id uuid;
  current_count integer;
  current_time timestamptz := clock_timestamp();
begin
  if p_consent is distinct from true
     or p_name is null or char_length(btrim(p_name)) not between 2 and 100
     or p_phone is null or p_phone !~ '^[+0-9() .-]{7,24}$'
     or (p_email is not null and (char_length(p_email) > 254 or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'))
     or p_mode not in ('in_person','online')
     or p_language not in ('en','hi')
     or p_client_key is null or p_client_key !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid appointment request' using errcode = '22023';
  end if;

  insert into private.appointment_request_limits(client_key,window_started_at,request_count,updated_at)
  values (p_client_key,current_time,1,current_time)
  on conflict (client_key) do update set
    request_count = case when private.appointment_request_limits.window_started_at <= current_time - interval '1 hour'
      then 1 else private.appointment_request_limits.request_count + 1 end,
    window_started_at = case when private.appointment_request_limits.window_started_at <= current_time - interval '1 hour'
      then current_time else private.appointment_request_limits.window_started_at end,
    updated_at = current_time
  returning request_count into current_count;
  if current_count > 3 then
    raise exception 'Appointment request limit reached' using errcode = 'P0001';
  end if;

  select * into selected_slot from public.appointment_slots
    where id = p_slot_id and is_available = true and starts_at > current_time
    for update;
  if not found then
    raise exception 'This appointment slot is no longer available' using errcode = 'P0001';
  end if;

  if (selected_slot.starts_at at time zone 'Asia/Kolkata')::time < time '15:00'
     or (selected_slot.starts_at at time zone 'Asia/Kolkata')::time >= time '19:00'
     or selected_slot.ends_at - selected_slot.starts_at <> interval '30 minutes' then
    raise exception 'This appointment slot is outside office hours' using errcode = 'P0001';
  end if;

  insert into public.appointments(slot_id,name,phone,email,consultation_mode,language,consent_at,retention_until)
  values (p_slot_id,btrim(p_name),btrim(p_phone),nullif(btrim(coalesce(p_email,'')),''),p_mode,p_language,current_time,current_time+interval '90 days')
  returning id into new_id;
  update public.appointment_slots set is_available = false where id = p_slot_id;
  insert into public.appointment_events(appointment_id,event_type,metadata)
  values (new_id,'appointment.requested',jsonb_build_object('consultation_mode',p_mode,'language',p_language));
  return new_id;
end;
$function$;

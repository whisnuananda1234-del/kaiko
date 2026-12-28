grant select on public.ai_usage_records to service_role;

create function public.reserve_kaiko_ai(
  p_user uuid, p_id uuid, p_module text, p_action text,
  p_hash text, p_hold jsonb, p_limits jsonb, p_window integer, p_timeout integer
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  used record;
  active_requests integer;
  current_time_value timestamptz := clock_timestamp();
begin
  perform pg_advisory_xact_lock(hashtextextended('ai:' || p_user::text, 0));
  if exists (select 1 from public.ai_usage_records where user_id = p_user and
    (request_id = p_id or (active_fingerprint = p_hash and finished_at is null and expires_at > current_time_value))) then
    return jsonb_build_object('status', 'duplicate');
  end if;
  select count(*) into active_requests from public.ai_usage_records
    where user_id = p_user and finished_at is null and expires_at > current_time_value;
  update public.ai_usage_records set active_fingerprint = null
    where user_id = p_user and expires_at <= current_time_value and active_fingerprint is not null;
  select count(*) as requests,
    coalesce(sum(conversation),0) as conversations,
    coalesce(sum(coalesce(tokens,token_hold)),0) as token_budget,
    coalesce(sum(tokens),0) as tokens,
    coalesce(sum(coalesce(transcription_ms,transcription_hold_ms)),0) as transcription_budget,
    coalesce(sum(coalesce(assessment_ms,assessment_hold_ms)),0) as assessment_budget,
    coalesce(sum(coalesce(synthesis_characters,synthesis_hold)),0) as synthesis_budget,
    coalesce(sum(transcription_ms),0) as transcription,
    coalesce(sum(assessment_ms),0) as assessment,
    coalesce(sum(synthesis_characters),0) as synthesis,
    coalesce(sum(estimated_usd),0) as estimate,
    coalesce(bool_or(incomplete_estimate),false) as incomplete
  into used from public.ai_usage_records
  where user_id = p_user and created_at > current_time_value - make_interval(secs => p_window);
  if used.requests >= (p_limits->>'requests')::integer or active_requests >= 4
    or used.conversations + (p_hold->>'conversation')::integer > (p_limits->>'conversation')::integer
    or used.token_budget + (p_hold->>'tokens')::integer > (p_limits->>'tokens')::integer
    or used.transcription_budget + (p_hold->>'transcription')::integer > (p_limits->>'transcription')::integer
    or used.assessment_budget + (p_hold->>'assessment')::integer > (p_limits->>'assessment')::integer
    or used.synthesis_budget + (p_hold->>'synthesis')::integer > (p_limits->>'synthesis')::integer then
    return jsonb_build_object('status', 'limit');
  end if;
  insert into public.ai_usage_records(user_id,request_id,module_id,action,expires_at,active_fingerprint,
    conversation,token_hold,transcription_hold_ms,assessment_hold_ms,synthesis_hold)
  values(p_user,p_id,p_module,p_action,current_time_value + make_interval(secs => p_timeout),p_hash,
    (p_hold->>'conversation')::smallint,(p_hold->>'tokens')::integer,(p_hold->>'transcription')::integer,
    (p_hold->>'assessment')::integer,(p_hold->>'synthesis')::integer);
  return jsonb_build_object('status','ok','usage',jsonb_build_object(
    'requests', used.requests + 1, 'remaining', (p_limits->>'requests')::integer - used.requests - 1,
    'tokens', used.tokens, 'reservedTokens', used.token_budget - used.tokens,
    'transcribedSeconds', used.transcription / 1000.0, 'assessedSeconds', used.assessment / 1000.0,
    'characters', used.synthesis, 'estimatedUsd', used.estimate, 'incompleteEstimate', used.incomplete));
end $$;

create function public.finish_kaiko_ai(
  p_user uuid, p_id uuid, p_usage jsonb, p_activity integer, p_assessment jsonb
) returns void
language plpgsql security definer set search_path = ''
as $$
declare finished_module text;
begin
  perform pg_advisory_xact_lock(hashtextextended('ai:' || p_user::text, 0));
  update public.ai_usage_records set
    finished_at = clock_timestamp(), active_fingerprint = null,
    tokens = (p_usage->>'tokens')::integer, transcription_ms = (p_usage->>'transcription')::integer,
    assessment_ms = (p_usage->>'assessment')::integer, synthesis_characters = (p_usage->>'synthesis')::integer,
    estimated_usd = (p_usage->>'estimatedUsd')::numeric,
    incomplete_estimate = (p_usage->>'incompleteEstimate')::boolean
  where user_id = p_user and request_id = p_id and finished_at is null
  returning module_id into finished_module;
  if finished_module is not null and p_assessment is not null and
    p_activity between 1 and (select activity_count from public.modules where id = finished_module) then
    insert into public.assessment_results(user_id,request_id,module_id,activity_ordinal,result)
      values (p_user,p_id,finished_module,p_activity,p_assessment);
  end if;
end $$;

revoke all on function public.reserve_kaiko_ai(uuid,uuid,text,text,text,jsonb,jsonb,integer,integer) from public, anon, authenticated;
revoke all on function public.finish_kaiko_ai(uuid,uuid,jsonb,integer,jsonb) from public, anon, authenticated;
grant execute on function public.reserve_kaiko_ai(uuid,uuid,text,text,text,jsonb,jsonb,integer,integer) to service_role;
grant execute on function public.finish_kaiko_ai(uuid,uuid,jsonb,integer,jsonb) to service_role;

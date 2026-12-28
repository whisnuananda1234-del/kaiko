create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (length(btrim(display_name)) between 1 and 60),
  mandarin_level text not null default 'New to Mandarin'
    check (mandarin_level in ('New to Mandarin', 'Beginner', 'Elementary', 'Intermediate', 'Advanced')),
  learning_goals text not null default '' check (length(learning_goals) <= 600),
  learning_language text not null default 'id' check (learning_language in ('id','en','zh-Hans')),
  pengyou_id text not null default 'qingqing' check (pengyou_id in ('qingqing','pingping','mingming'))
);

create table public.stages (
  id smallint primary key check (id > 0),
  title text not null
);

create table public.modules (
  id text primary key,
  stage_id smallint not null references public.stages(id),
  ordinal smallint not null unique,
  title text not null,
  activity_count smallint not null check (activity_count > 0)
);

insert into public.stages values
  (1,'Mandarin Essentials'), (2,'Daily Conversation'), (3,'Restaurant & F&B'),
  (4,'Hospitality'), (5,'Practical Mandarin');
insert into public.modules values
  ('greetings',1,1,'Greetings & Introductions',9),
  ('numbers-prices',1,2,'Numbers & Prices',9),
  ('everyday-conversations',2,3,'Everyday Conversations',9),
  ('directions',2,4,'Asking for Directions',9),
  ('restaurant',3,5,'Ordering Food & Drinks',16),
  ('customer-orders',3,6,'Taking Customer Orders',9),
  ('hotel-check-in',4,7,'Hotel Check-in',9),
  ('guest-requests',4,8,'Handling Guest Requests',9),
  ('shopping',5,9,'Shopping & Negotiating',9),
  ('transportation',5,10,'Transportation & Travel',9);

create table public.module_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id text not null references public.modules(id),
  revision integer not null check (revision > 0),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  updated_at timestamptz not null default now(),
  primary key (user_id, module_id)
);

create table public.module_completion (
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id text not null references public.modules(id),
  recorded_at timestamptz not null default now(),
  source text not null check (source in ('practice','guest_import')),
  primary key (user_id, module_id)
);

create table public.activity_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id text not null references public.modules(id),
  activity_id text not null check (length(activity_id) between 1 and 64),
  ordinal smallint not null check (ordinal > 0),
  first_finished_at timestamptz not null default now(),
  primary key (user_id, module_id, activity_id),
  unique (user_id, module_id, ordinal)
);

create table public.learning_sessions (
  user_id uuid not null,
  module_id text not null,
  revision integer not null,
  finished smallint not null check (finished >= 0),
  completed boolean not null,
  source text not null check (source in ('practice','guest_import')),
  recorded_at timestamptz not null default now(),
  primary key (user_id, module_id, revision),
  foreign key (user_id, module_id) references public.module_progress(user_id, module_id) on delete cascade
);
create index learning_sessions_history on public.learning_sessions(user_id, recorded_at desc);

create table public.vocabulary_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  hanzi text not null check (length(hanzi) between 1 and 90),
  pinyin text not null check (length(pinyin) between 1 and 160),
  meaning text not null check (length(meaning) between 1 and 240),
  first_practiced_at timestamptz not null default now(),
  primary key (user_id, hanzi)
);

create table public.learning_streaks (
  user_id uuid not null references auth.users(id) on delete cascade,
  practice_day date not null,
  primary key (user_id, practice_day)
);

create table public.ai_usage_records (
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  module_id text not null references public.modules(id),
  action text not null check (action in ('hint','turn','audio')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  finished_at timestamptz,
  active_fingerprint text check (length(active_fingerprint) = 64),
  conversation smallint not null check (conversation in (0,1)),
  token_hold integer not null check (token_hold >= 0),
  transcription_hold_ms integer not null check (transcription_hold_ms >= 0),
  assessment_hold_ms integer not null check (assessment_hold_ms >= 0),
  synthesis_hold integer not null check (synthesis_hold >= 0),
  tokens integer check (tokens >= 0),
  transcription_ms integer check (transcription_ms >= 0),
  assessment_ms integer check (assessment_ms >= 0),
  synthesis_characters integer check (synthesis_characters >= 0),
  estimated_usd numeric check (estimated_usd >= 0),
  incomplete_estimate boolean not null default true,
  primary key (user_id, request_id)
);
create index ai_usage_window on public.ai_usage_records(user_id, created_at desc);

create table public.assessment_results (
  user_id uuid not null,
  request_id uuid not null,
  module_id text not null references public.modules(id),
  activity_ordinal smallint not null check (activity_ordinal > 0),
  result jsonb not null check (jsonb_typeof(result) = 'object' and pg_column_size(result) <= 12000),
  recorded_at timestamptz not null default now(),
  primary key (user_id, request_id),
  foreign key (user_id, request_id) references public.ai_usage_records(user_id, request_id) on delete cascade
);
create index assessment_history on public.assessment_results(user_id, recorded_at desc);

alter table public.stages enable row level security;
alter table public.modules enable row level security;
revoke all on public.stages, public.modules from public, anon, authenticated;
grant select on public.stages, public.modules to anon, authenticated;
create policy read_stages on public.stages for select to anon, authenticated using (true);
create policy read_modules on public.modules for select to anon, authenticated using (true);

do $$
declare rel text;
begin
  foreach rel in array array['profiles','module_progress','module_completion','activity_progress',
    'learning_sessions','vocabulary_progress','learning_streaks','ai_usage_records','assessment_results'] loop
    execute format('alter table public.%I enable row level security', rel);
    execute format('revoke all on public.%I from public, anon, authenticated', rel);
    execute format('create policy read_own on public.%I for select to authenticated using ((select auth.uid()) = user_id)', rel);
    if rel <> 'ai_usage_records' then
      execute format('grant select on public.%I to authenticated', rel);
    end if;
  end loop;
end $$;
grant select (user_id, request_id, module_id, action, created_at, finished_at, tokens,
  transcription_ms, assessment_ms, synthesis_characters, estimated_usd, incomplete_estimate)
  on public.ai_usage_records to authenticated;
grant insert, update on public.profiles to authenticated;
create policy insert_own on public.profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy update_own on public.profiles for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create function public.save_kaiko_progress(
  p_module text, p_expected integer, p_snapshot jsonb, p_activities jsonb, p_vocabulary jsonb
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  prior public.module_progress;
  count_activities integer;
  next_cursor integer;
  next_finished integer;
  next_completed boolean;
  completion boolean;
  changed_completion boolean;
  revision_next integer;
  import_guest boolean := p_expected is null;
  source_name text := case when p_expected is null then 'guest_import' else 'practice' end;
begin
  if actor is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  select activity_count into count_activities from public.modules where id = p_module;
  if count_activities is null or coalesce(pg_column_size(p_snapshot), 0) not between 1 and 24000
    or coalesce(jsonb_typeof(p_snapshot), '') <> 'object'
    or coalesce(jsonb_typeof(p_snapshot->'results'), '') <> 'object'
    or coalesce(jsonb_typeof(p_snapshot->'selections'), '') <> 'object'
    or coalesce(jsonb_typeof(p_snapshot->'completed'), '') <> 'boolean'
    or coalesce(jsonb_typeof(p_activities), '') <> 'array'
    or coalesce(jsonb_typeof(p_vocabulary), '') <> 'array'
    or pg_column_size(p_activities) > 10000 or pg_column_size(p_vocabulary) > 24000 then
    raise exception 'Invalid module progress' using errcode = '22023';
  end if;
  next_cursor := (p_snapshot->>'cursor')::integer;
  next_finished := (p_snapshot->>'finished')::integer;
  next_completed := (p_snapshot->>'completed')::boolean;
  if next_cursor is null or next_cursor not between 0 and count_activities + 1
    or next_finished is null or next_finished not between greatest(0, next_cursor - 1) and count_activities
    or jsonb_array_length(p_activities) <> next_finished
    or jsonb_array_length(p_vocabulary) > 100 then
    raise exception 'Invalid module progress' using errcode = '22023';
  end if;
  -- Serialize saves including the first write, when there is no row to lock yet.
  perform pg_advisory_xact_lock(hashtextextended('progress:' || actor::text || ':' || p_module, 0));
  select * into prior from public.module_progress where user_id = actor and module_id = p_module;
  if not import_guest and p_expected <> coalesce(prior.revision, 0) then
    return jsonb_build_object('conflict', true, 'snapshot', prior.snapshot, 'revision', coalesce(prior.revision, 0));
  end if;
  select exists (
    select 1 from public.module_completion where user_id = actor and module_id = p_module
  ) into completion;
  if import_guest and prior.revision is not null and (prior.snapshot->>'finished')::integer >= next_finished then
    p_snapshot := prior.snapshot;
  end if;
  changed_completion := not completion and next_completed and (next_finished = count_activities or import_guest);
  completion := completion or changed_completion;
  p_snapshot := jsonb_set(p_snapshot, '{completed}', to_jsonb(completion));
  if prior.snapshot = p_snapshot then
    return jsonb_build_object('conflict', false, 'snapshot', prior.snapshot, 'revision', prior.revision);
  end if;
  revision_next := coalesce(prior.revision, 0) + 1;
  insert into public.module_progress(user_id, module_id, revision, snapshot)
    values(actor, p_module, revision_next, p_snapshot)
    on conflict (user_id, module_id) do update
      set revision = excluded.revision, snapshot = excluded.snapshot, updated_at = now();
  if changed_completion then
    insert into public.module_completion(user_id, module_id, source) values(actor, p_module, source_name);
  end if;
  if next_finished > coalesce((prior.snapshot->>'finished')::integer, 0) or changed_completion then
    insert into public.learning_sessions(user_id, module_id, revision, finished, completed, source)
      values (actor, p_module, revision_next, next_finished, completion, source_name);
    if not import_guest then
      insert into public.learning_streaks values (actor, (now() at time zone 'UTC')::date) on conflict do nothing;
    end if;
  end if;
  insert into public.activity_progress(user_id, module_id, activity_id, ordinal)
    select actor, p_module, item #>> '{}', position::smallint
    from jsonb_array_elements(p_activities) with ordinality as activity(item, position)
    on conflict do nothing;
  insert into public.vocabulary_progress(user_id, hanzi, pinyin, meaning)
    select actor, zh, py, meaning from jsonb_to_recordset(p_vocabulary) as v(zh text, py text, meaning text)
    on conflict do nothing;
  return jsonb_build_object('conflict', false, 'snapshot', p_snapshot, 'revision', revision_next);
end $$;
revoke all on function public.save_kaiko_progress(text, integer, jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.save_kaiko_progress(text, integer, jsonb, jsonb, jsonb) to authenticated;

create function public.init_kaiko_profile()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(user_id, display_name)
    values(new.id, coalesce(nullif(left(btrim(new.raw_user_meta_data->>'display_name'),60),''),'Learner'))
    on conflict do nothing;
  return new;
end $$;
revoke all on function public.init_kaiko_profile() from public, anon, authenticated;
create trigger kaiko_new_user_profile after insert on auth.users
  for each row execute function public.init_kaiko_profile();

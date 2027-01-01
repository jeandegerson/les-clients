-- Additive only: We Are Still Alive anonymous café persistence.
-- No changes to other projects' tables, permissions or Realtime channels.
begin;
create schema if not exists cafe_world_private;
revoke all on schema cafe_world_private from public, anon, authenticated;
create table if not exists cafe_world_private.worlds (
 room text primary key check (room ~ '^[A-Z0-9]{1,40}$'),
 state jsonb,
 revision bigint not null default 0,
 lease_token uuid,
 lease_until timestamptz not null default '-infinity',
 client_seq bigint not null default 0,
 updated_at timestamptz not null default now()
);
alter table cafe_world_private.worlds enable row level security;
revoke all on cafe_world_private.worlds from public, anon, authenticated;
-- The single public café intentionally has no authentication. A secret
-- random capability, NEVER broadcast in Presence, limits writing to the
-- current lease holder. A late checkpoint is allowed only if no newer
-- token has been granted; row locking serializes that race. This is not a
-- substitute for server-side gameplay.
create or replace function cafe_world_private.claim(p_room text,p_token uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare w cafe_world_private.worlds%rowtype; t timestamptz := clock_timestamp();
begin
 if p_room is null or p_room !~ '^(CAFE|(?:TEST|OPEN|SOCIAL|SERVE|VOICE|PERSIST)[A-Z0-9]{1,24})$' or p_token is null then
  raise exception 'Invalid cafe room or lease token';
 end if;
 -- Only the actual cafe is permanent; diagnostic rooms expire automatically.
 if p_room <> 'CAFE' then
  -- Serialize creation only, with a fixed ceiling on temporary diagnostics.
  perform pg_catalog.pg_advisory_xact_lock(79496730);
  delete from cafe_world_private.worlds where room <> 'CAFE' and updated_at < t-interval '1 day' and lease_until < t;
  if not exists(select 1 from cafe_world_private.worlds where room=p_room) and (select count(*) from cafe_world_private.worlds where room<>'CAFE')>=128 then
   raise exception 'Temporary cafe room limit';
  end if;
 end if;
 insert into cafe_world_private.worlds(room) values(p_room) on conflict do nothing;
 select * into w from cafe_world_private.worlds where room=p_room for update;
 if w.lease_token is not null and w.lease_token <> p_token and w.lease_until > t then
  return jsonb_build_object('acquired',false);
 end if;
 update cafe_world_private.worlds set lease_token=p_token,lease_until=t+interval '30 seconds',
  client_seq=case when lease_token=p_token then client_seq else 0 end,updated_at=t
  where room=p_room returning * into w;
 return jsonb_build_object('acquired',true,'revision',w.revision,'state',w.state,'serial',w.client_seq,'expires_at',floor(extract(epoch from w.lease_until)*1000));
end $$;
create or replace function cafe_world_private.checkpoint(p_room text,p_token uuid,p_seq bigint,p_state jsonb,p_release boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare w cafe_world_private.worlds%rowtype; t timestamptz := clock_timestamp(); o jsonb; v jsonb; component bigint; k text; seen text[]:='{}';
begin
 if p_room is null or p_room !~ '^(CAFE|(?:TEST|OPEN|SOCIAL|SERVE|VOICE|PERSIST)[A-Z0-9]{1,24})$' or p_token is null or p_seq is null or p_seq < 1 or p_release is null then
  raise exception 'Invalid cafe checkpoint';
 end if;
 if p_state is not null and (jsonb_typeof(p_state) <> 'object' or octet_length(p_state::text)>32768 or
    p_state->>'version' is distinct from '1' or jsonb_typeof(p_state->'objects') is distinct from 'array' or
    jsonb_array_length(p_state->'objects')>150) then
  raise exception 'Invalid cafe snapshot';
 end if;
 if p_state is not null then
  if coalesce(jsonb_array_length(p_state->'puddles'),0)>36 or coalesce(jsonb_array_length(p_state->'chips'),0)>56 then
   raise exception 'Invalid cafe mess count';
  end if;
  for o in select value from jsonb_array_elements(p_state->'objects') loop
   k:=o->>'key';
   if jsonb_typeof(o)<>'object' or k is null or k !~ '^[A-Za-z0-9:_-]{1,40}$' or k=any(seen)
      or jsonb_typeof(o->'pose') is distinct from 'array' or jsonb_array_length(o->'pose')<>7
      or jsonb_typeof(o->'used') is distinct from 'boolean' then
    raise exception 'Invalid cafe object';
   end if;
   seen:=array_append(seen,k);
   for v,component in select value,ordinality from jsonb_array_elements(o->'pose') with ordinality loop
    if jsonb_typeof(v)<>'number' or v::text !~ '^-?[0-9]+$' or abs(v::text::numeric)>(case when component=3 then 13000 else 10000 end) then
     raise exception 'Invalid cafe transform';
    end if;
   end loop;
   if (o->'pose'->>1)::numeric not between -3400 and 6000
      or (select sum((value::text::numeric)^2) from jsonb_array_elements(o->'pose') with ordinality where ordinality>3) not between 250000 and 2250000 then
    raise exception 'Invalid cafe position or orientation';
   end if;
   foreach k in array array['fill','drunk','bites','replace'] loop
    if o?k and (jsonb_typeof(o->k)<>'number' or (o->>k)::numeric not between 0 and
       case when k='bites' then 3 when k='replace' then 60 else 1000 end) then
     raise exception 'Invalid cafe consumable state';
    end if;
   end loop;
  end loop;
 end if;
 select * into w from cafe_world_private.worlds where room=p_room for update;
 if not found or w.lease_token is distinct from p_token or w.client_seq >= p_seq then
  return jsonb_build_object('saved',false);
 end if;
 update cafe_world_private.worlds set
  state=coalesce(p_state,state),revision=revision+case when p_state is null then 0 else 1 end,client_seq=p_seq,
  lease_token=case when p_release then null else p_token end,
  lease_until=case when p_release then t else t+interval '30 seconds' end,updated_at=t
  where room=p_room returning * into w;
 return jsonb_build_object('saved',true,'revision',w.revision,'expires_at',floor(extract(epoch from w.lease_until)*1000));
end $$;
revoke execute on function cafe_world_private.claim(text,uuid) from public,anon,authenticated;
revoke execute on function cafe_world_private.checkpoint(text,uuid,bigint,jsonb,boolean) from public,anon,authenticated;
grant usage on schema cafe_world_private to anon,authenticated;
grant execute on function cafe_world_private.claim(text,uuid) to anon,authenticated;
grant execute on function cafe_world_private.checkpoint(text,uuid,bigint,jsonb,boolean) to anon,authenticated;
-- Public API wrappers have no elevated privileges. The controlled implementation
-- lives outside the exposed schema, and no client can read or update the table.
create or replace function public.cafe_world_claim(p_room text,p_token uuid)
returns jsonb language sql security invoker set search_path = '' as $$
 select cafe_world_private.claim(p_room,p_token)
$$;
create or replace function public.cafe_world_checkpoint(p_room text,p_token uuid,p_seq bigint,p_state jsonb,p_release boolean)
returns jsonb language sql security invoker set search_path = '' as $$
 select cafe_world_private.checkpoint(p_room,p_token,p_seq,p_state,p_release)
$$;
revoke execute on function public.cafe_world_claim(text,uuid) from public,anon,authenticated;
revoke execute on function public.cafe_world_checkpoint(text,uuid,bigint,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.cafe_world_claim(text,uuid) to anon,authenticated;
grant execute on function public.cafe_world_checkpoint(text,uuid,bigint,jsonb,boolean) to anon,authenticated;
commit;

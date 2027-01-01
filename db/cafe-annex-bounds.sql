-- v0.26: extend only the transform bounds for the new rear annex and cellar.
-- No data, permissions, leases or other project tables are modified.
begin;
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
commit;

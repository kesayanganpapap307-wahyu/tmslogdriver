-- Driver access for the shared TSMLog Supabase project.
-- Run this in the Supabase SQL Editor after checking that no existing
-- shipments/notifications policy grants broader access to authenticated users.

create or replace function public.normalize_driver_phone(phone text)
returns text
language sql
immutable
set search_path = pg_catalog
as $$
  select case
    when digits like '62%' then '0' || substr(digits, 3)
    else digits
  end
  from (
    select regexp_replace(coalesce(phone, ''), '[^0-9]', '', 'g') as digits
  ) normalized;
$$;

grant execute on function public.normalize_driver_phone(text) to authenticated;

alter table public.shipments enable row level security;

drop policy if exists "tms_admin_manage_shipments" on public.shipments;
create policy "tms_admin_manage_shipments"
on public.shipments
for all
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "driver_read_assigned_shipments" on public.shipments;
create policy "driver_read_assigned_shipments"
on public.shipments
for select
to authenticated
using (
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'driver'
  and public.normalize_driver_phone(driver_phone) =
      public.normalize_driver_phone(auth.jwt() -> 'app_metadata' ->> 'phone')
);

drop policy if exists "driver_update_assigned_shipments" on public.shipments;
create policy "driver_update_assigned_shipments"
on public.shipments
for update
to authenticated
using (
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'driver'
  and public.normalize_driver_phone(driver_phone) =
      public.normalize_driver_phone(auth.jwt() -> 'app_metadata' ->> 'phone')
)
with check (
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'driver'
  and public.normalize_driver_phone(driver_phone) =
      public.normalize_driver_phone(auth.jwt() -> 'app_metadata' ->> 'phone')
);

create or replace function public.get_driver_shipments()
returns setof public.shipments
language sql
stable
security invoker
set search_path = pg_catalog, public
as $$
  select s.*
  from public.shipments as s
  where (auth.jwt() -> 'app_metadata' ->> 'role') = 'driver'
    and public.normalize_driver_phone(s.driver_phone) =
        public.normalize_driver_phone(auth.jwt() -> 'app_metadata' ->> 'phone')
  order by s.created_at desc nulls last;
$$;

grant execute on function public.get_driver_shipments() to authenticated;

create or replace function public.guard_driver_shipment_update()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  user_role text := auth.jwt() -> 'app_metadata' ->> 'role';
begin
  if coalesce(auth.role(), '') <> 'authenticated' or user_role = 'admin' then
    return new;
  end if;

  if user_role <> 'driver'
     or public.normalize_driver_phone(new.driver_phone) <>
        public.normalize_driver_phone(auth.jwt() -> 'app_metadata' ->> 'phone') then
    raise exception 'Driver is not authorized to update this shipment';
  end if;

  if (to_jsonb(new) - array[
        'stage', 'uj_status', 'tara_weight', 'bruto_weight', 'netto_muat',
        'sj_number', 'load_date', 'origin_photo', 'netto_bongkar',
        'unload_date', 'unload_photo', 'incident', 'updated_at'
      ]) is distinct from
     (to_jsonb(old) - array[
        'stage', 'uj_status', 'tara_weight', 'bruto_weight', 'netto_muat',
        'sj_number', 'load_date', 'origin_photo', 'netto_bongkar',
        'unload_date', 'unload_photo', 'incident', 'updated_at'
      ]) then
    raise exception 'Drivers may only update operational shipment fields';
  end if;

  if new.stage is distinct from old.stage and not (
       (old.stage = 1 and new.stage = 2 and new.uj_status = 'Menunggu Approval Admin')
       or (old.stage = 3 and new.stage = 4 and new.netto_muat is not null)
       or (old.stage = 4 and new.stage = 5 and new.netto_bongkar is not null)
     ) then
    raise exception 'Invalid driver shipment stage transition';
  end if;

  return new;
end;
$$;

drop trigger if exists "guard_driver_shipment_update" on public.shipments;
create trigger "guard_driver_shipment_update"
before update on public.shipments
for each row execute function public.guard_driver_shipment_update();

alter table public.notifications enable row level security;

drop policy if exists "tms_admin_manage_notifications" on public.notifications;
create policy "tms_admin_manage_notifications"
on public.notifications
for all
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "driver_notify_admin_for_assigned_shipments" on public.notifications;
create policy "driver_notify_admin_for_assigned_shipments"
on public.notifications
for insert
to authenticated
with check (
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'driver'
  and target_role = 'admin'
  and exists (
    select 1
    from public.shipments as s
    where s.plate_number = target_plate
      and public.normalize_driver_phone(s.driver_phone) =
          public.normalize_driver_phone(auth.jwt() -> 'app_metadata' ->> 'phone')
  )
);

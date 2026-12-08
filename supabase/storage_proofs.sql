-- Private Supabase Storage bucket for shipment evidence photos.
-- Apply in the same Supabase project as the driver and admin apps.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'shipment-proofs',
  'shipment-proofs',
  false,
  15728640,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif']
)
on conflict (id) do update set
  name = excluded.name,
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "driver_upload_own_shipment_proofs" on storage.objects;
create policy "driver_upload_own_shipment_proofs"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'shipment-proofs'
  and (auth.jwt() -> 'app_metadata' ->> 'role') = 'driver'
  and (storage.foldername(name))[1] =
      (auth.jwt() -> 'app_metadata' ->> 'driver_profile_id')
  and exists (
    select 1
    from public.shipments as s
    where s.id::text = (storage.foldername(name))[2]
      and public.normalize_driver_phone(s.driver_phone) =
          public.normalize_driver_phone(auth.jwt() -> 'app_metadata' ->> 'phone')
  )
);

drop policy if exists "admin_and_driver_read_shipment_proofs" on storage.objects;
create policy "admin_and_driver_read_shipment_proofs"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'shipment-proofs'
  and (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    or (
      (auth.jwt() -> 'app_metadata' ->> 'role') = 'driver'
      and (storage.foldername(name))[1] =
          (auth.jwt() -> 'app_metadata' ->> 'driver_profile_id')
      and exists (
        select 1
        from public.shipments as s
        where s.id::text = (storage.foldername(name))[2]
          and public.normalize_driver_phone(s.driver_phone) =
              public.normalize_driver_phone(auth.jwt() -> 'app_metadata' ->> 'phone')
      )
    )
  )
);

drop policy if exists "driver_delete_own_shipment_proofs" on storage.objects;
create policy "driver_delete_own_shipment_proofs"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'shipment-proofs'
  and (auth.jwt() -> 'app_metadata' ->> 'role') = 'driver'
  and (storage.foldername(name))[1] =
      (auth.jwt() -> 'app_metadata' ->> 'driver_profile_id')
  and exists (
    select 1
    from public.shipments as s
    where s.id::text = (storage.foldername(name))[2]
      and public.normalize_driver_phone(s.driver_phone) =
          public.normalize_driver_phone(auth.jwt() -> 'app_metadata' ->> 'phone')
  )
);

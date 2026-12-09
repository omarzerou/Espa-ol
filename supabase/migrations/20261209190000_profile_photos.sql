-- Real profile photos. The file lives in a private bucket and is shown with short-lived signed
-- links. Only the server (service role) writes the path, after checking who is uploading, so a
-- user can never point her profile at someone else's file.
alter table public.profiles
  add column photo_path text
  check (photo_path is null or photo_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.webp$');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', false, 307200, array['image/webp'])
on conflict (id) do nothing;

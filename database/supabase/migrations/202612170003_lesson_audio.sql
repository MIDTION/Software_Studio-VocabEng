begin;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lesson-audio','lesson-audio',false,5242880,array['audio/wav','audio/x-wav']);

create policy vocabeng_read_campus_calls on storage.objects
for select to authenticated
using (bucket_id = 'lesson-audio' and name = 'campus-calls.wav');
commit;

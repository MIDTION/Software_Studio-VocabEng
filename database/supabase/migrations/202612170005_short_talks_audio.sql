begin;
alter policy vocabeng_read_campus_calls on storage.objects
using (bucket_id = 'lesson-audio' and name in ('campus-calls.wav','short-talks.wav'));
commit;

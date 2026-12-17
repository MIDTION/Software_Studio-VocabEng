# Campus calls — dev audio

The WAV is synthetic test audio from FFmpeg/libflite (`slt` for Mina, `awb` for Ben), based on the project-written transcript in [the content migration](../../../database/supabase/migrations/202612170002_campus_content.sql). It is not recorded exam audio. Use it for integration testing; replace it with team-approved audio before release if needed. Upload to the private `lesson-audio` bucket as `campus-calls.wav`; do not place it in the frontend public directory.

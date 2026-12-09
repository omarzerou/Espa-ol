-- Phone and computer recordings: m4a, aac, webm and wav as browsers report them.
update storage.buckets
set allowed_mime_types = array[
  'video/mp4', 'video/webm', 'application/pdf',
  'audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/webm',
  'image/jpeg', 'image/png', 'image/webp', 'image/gif'
]
where id = 'lesson-media';

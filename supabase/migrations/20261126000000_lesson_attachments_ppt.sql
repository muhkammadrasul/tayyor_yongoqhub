-- Darsga PowerPoint (ppt, pptx) fayllarini ham biriktirish va bitta fayl hajmini 50 MB gacha oshirish.
-- Supabase boshqaruv panelida: SQL Editor -> New query -> shu matnni joylab, Run bosing. Bir necha marta ishga tushirsa ham zarari yo'q.

alter table public.lesson_attachments drop constraint if exists lesson_attachments_file_type_check;
alter table public.lesson_attachments
  add constraint lesson_attachments_file_type_check check (file_type in ('pdf', 'ppt', 'pptx', 'cpp'));

update storage.buckets
set file_size_limit = 52428800, -- 50 MB
    allowed_mime_types = array[
      'application/pdf',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/x-c++src',
      'text/plain',
      'application/octet-stream'
    ]
where id = 'lesson-files';

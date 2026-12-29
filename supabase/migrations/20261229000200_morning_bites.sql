-- Insert Morning Bites in its curriculum stage and retain existing lesson IDs.
update public.modules set ordinal = ordinal + 100 where ordinal between 10 and 13;
update public.modules set ordinal = ordinal - 98 where ordinal between 110 and 113;

insert into public.modules (id, stage_id, ordinal, title, activity_count) values
  ('morning-bites-menu', 3, 10, 'Kenali menu sarapan', 5),
  ('morning-bites-flavors', 3, 11, 'Ceritakan rasa sarapan', 5);

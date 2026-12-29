-- Open three ordinal slots without changing any existing lesson IDs or saved activity keys.
update public.modules set ordinal = ordinal + 100 where ordinal between 3 and 10;
update public.modules set ordinal = ordinal - 97 where ordinal between 103 and 110;

insert into public.modules (id, stage_id, ordinal, title, activity_count) values
  ('mandarin-101-pinyin', 1, 3, 'Kenali pinyin', 5),
  ('mandarin-101-tones', 1, 4, 'Kenali empat nada', 6),
  ('mandarin-101-numbers', 1, 5, 'Angka 1–100', 7);

-- Add three workbook follow-up lessons. Existing lesson and activity identifiers stay unchanged.
update public.modules set ordinal = ordinal + 1000 where ordinal between 1 and 47;

update public.modules as m set ordinal = target.ordinal
from (values
  ('greetings', 1),
  ('numbers-prices', 3),
  ('mandarin-101-pinyin', 5),
  ('mandarin-101-tones', 6),
  ('mandarin-101-numbers', 7),
  ('everyday-conversations', 8),
  ('directions', 9),
  ('my-hobbies-1', 10),
  ('my-hobbies-2', 11),
  ('local-etiquette-1', 12),
  ('local-etiquette-2', 13),
  ('movie-night-1', 14),
  ('movie-night-2', 15),
  ('party-time-1', 16),
  ('party-time-2', 17),
  ('date-night-1', 18),
  ('date-night-2', 19),
  ('gossip-time-1', 20),
  ('gossip-time-2', 21),
  ('meet-the-family-1', 22),
  ('meet-the-family-2', 23),
  ('restaurant', 24),
  ('customer-orders', 25),
  ('morning-bites-menu', 26),
  ('morning-bites-flavors', 27),
  ('hotel-check-in', 29),
  ('guest-requests', 30),
  ('spa-relax-1', 31),
  ('spa-relax-2', 32),
  ('shopping', 33),
  ('transportation', 34),
  ('daily-tech-1', 35),
  ('daily-tech-2', 36),
  ('at-the-airport-1', 37),
  ('at-the-airport-2', 38),
  ('passport-check-1', 39),
  ('passport-check-2', 40),
  ('bank-money-1', 41),
  ('bank-money-2', 42),
  ('doctor-visit-1', 43),
  ('doctor-visit-2', 44),
  ('emergency-sos-1', 45),
  ('emergency-sos-2', 46),
  ('job-interview-1', 47),
  ('job-interview-2', 48),
  ('office-meeting-1', 49),
  ('office-meeting-2', 50)
) as target(id, ordinal)
where target.id = m.id;

insert into public.modules (id, stage_id, ordinal, title, activity_count) values
  ('first-meet-background', 1, 2, 'Tanya asal dan pekerjaan', 5),
  ('grocery-run-aisles', 1, 4, 'Cari lorong, timbang, lalu ke kasir', 6),
  ('morning-bites-hot', 3, 28, 'Pesan jianbing dan tanya suhu', 5);

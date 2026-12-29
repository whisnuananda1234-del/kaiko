-- Renumber the catalog for display order. Saved progress retains its existing lesson IDs.
update public.modules set ordinal = ordinal + 1000 where id in (
  'greetings', 'numbers-prices', 'mandarin-101-pinyin', 'mandarin-101-tones', 'mandarin-101-numbers', 'everyday-conversations', 'directions', 'restaurant', 'customer-orders', 'morning-bites-menu', 'morning-bites-flavors', 'hotel-check-in', 'guest-requests', 'shopping', 'transportation'
);

update public.modules as m set ordinal = target.ordinal
from (values
  ('greetings', 1),
  ('numbers-prices', 2),
  ('mandarin-101-pinyin', 3),
  ('mandarin-101-tones', 4),
  ('mandarin-101-numbers', 5),
  ('everyday-conversations', 6),
  ('directions', 7),
  ('restaurant', 22),
  ('customer-orders', 23),
  ('morning-bites-menu', 24),
  ('morning-bites-flavors', 25),
  ('hotel-check-in', 26),
  ('guest-requests', 27),
  ('shopping', 30),
  ('transportation', 31)
) as target(id, ordinal)
where target.id = m.id;

insert into public.modules (id, stage_id, ordinal, title, activity_count) values
  ('my-hobbies-1', 2, 8, 'Kesukaan sehari-hari', 4),
  ('my-hobbies-2', 2, 9, 'Ajak teman', 4),
  ('local-etiquette-1', 2, 10, 'Memberi hadiah', 4),
  ('local-etiquette-2', 2, 11, 'Sopan di meja makan', 4),
  ('movie-night-1', 2, 12, 'Tiket dan kursi', 4),
  ('movie-night-2', 2, 13, 'Bahas film dan drama', 4),
  ('party-time-1', 2, 14, 'Buka obrolan', 4),
  ('party-time-2', 2, 15, 'Pujian dan bersulang', 4),
  ('date-night-1', 2, 16, 'Ajak kencan dengan sopan', 4),
  ('date-night-2', 2, 17, 'Pujian dan perhatian', 4),
  ('gossip-time-1', 2, 18, 'Tangkap reaksi kaget', 4),
  ('gossip-time-2', 2, 19, 'Ceritakan kejadian fiktif', 4),
  ('meet-the-family-1', 2, 20, 'Panggilan keluarga', 4),
  ('meet-the-family-2', 2, 21, 'Makan bersama keluarga', 4),
  ('spa-relax-1', 4, 28, 'Pilih layanan dan durasi', 4),
  ('spa-relax-2', 4, 29, 'Sampaikan kenyamanan', 4),
  ('daily-tech-1', 5, 32, 'Wi-Fi dan SIM', 4),
  ('daily-tech-2', 5, 33, 'Minta bantuan aplikasi', 4),
  ('at-the-airport-1', 5, 34, 'Check-in dan bagasi', 4),
  ('at-the-airport-2', 5, 35, 'Gate dan perubahan jadwal', 4),
  ('passport-check-1', 5, 36, 'Jawab tujuan dan durasi', 4),
  ('passport-check-2', 5, 37, 'Alamat dan deklarasi', 4),
  ('bank-money-1', 5, 38, 'Rekening dan tukar uang', 4),
  ('bank-money-2', 5, 39, 'Transfer dan kendala kartu', 4),
  ('doctor-visit-1', 5, 40, 'Bagian tubuh dan gejala', 4),
  ('doctor-visit-2', 5, 41, 'Alergi dan pertanyaan obat', 4),
  ('emergency-sos-1', 5, 42, 'Lapor kehilangan', 4),
  ('emergency-sos-2', 5, 43, 'Minta bantuan segera', 4),
  ('job-interview-1', 5, 44, 'Perkenalkan pengalaman', 4),
  ('job-interview-2', 5, 45, 'Jawab pertanyaan HR', 4),
  ('office-meeting-1', 5, 46, 'Sampaikan ide dan tanggapan', 4),
  ('office-meeting-2', 5, 47, 'Tutup rapat dan tindak lanjut', 4);

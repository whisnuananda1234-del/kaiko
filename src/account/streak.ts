const dayLength = 86_400_000;
function dateKey(day: number) {
  return new Date(day * dayLength).toISOString().slice(0, 10);
}
export function streakFor(dates: string[], now = Date.now()) {
  const set = new Set(dates);
  const today = Math.floor(now / dayLength);
  const weekday = (new Date(now).getUTCDay() + 6) % 7;
  let day = set.has(dateKey(today)) ? today : today - 1;
  let count = 0;
  while (set.has(dateKey(day))) {
    day--;
    count++;
  }
  return { count, weekday, practiced: Array.from({ length: 7 }, (_, i) => set.has(dateKey(today - weekday + i))) };
}

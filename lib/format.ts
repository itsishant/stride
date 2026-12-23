const asDate = (day: string) => new Date(`${day}T00:00:00Z`);
const formatter = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options });

const short = formatter({ day: "numeric", month: "short" });
const full = formatter({ weekday: "short", day: "numeric", month: "short" });
const weekday = formatter({ weekday: "short" });

export const shortDay = (day: string) => short.format(asDate(day));
export const weekdayOf = (day: string) => weekday.format(asDate(day));
export const number = (value: number) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 }).format(value);
export const soFar = (value: number) => number(Math.floor(Math.round(value * 100) / 10) / 10);
export const plural = (count: number, word: string) => `${number(count)} ${word}${count === 1 ? "" : "s"}`;

export const shiftDay = (day: string, count: number) => new Date(asDate(day).getTime() + count * 86400000).toISOString().slice(0, 10);

export const friendlyDay = (day: string, today: string) => {
  if (day === today) return "Today";
  if (day === shiftDay(today, -1)) return "Yesterday";
  return full.format(asDate(day));
};

export const deviceTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
export const sameTimezone = (first: string, second: string) => {
  const canonical = (timeZone: string) => Intl.DateTimeFormat("en", { timeZone }).resolvedOptions().timeZone;
  return canonical(first) === canonical(second);
};

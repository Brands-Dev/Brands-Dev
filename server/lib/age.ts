const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Completed years between two YYYY-MM-DD dates (null if either is malformed). */
export function ageOn(birth: string, today: string): number | null {
  const b = birth.match(DATE);
  const t = today.match(DATE);
  if (!b || !t) return null;
  const age = Number(t[1]) - Number(b[1]);
  return t[2] + t[3] < b[2] + b[3] ? age - 1 : age; // birthday not reached yet this year
}

/** Today in Brasília, as YYYY-MM-DD. */
export const todayInBrazil = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());

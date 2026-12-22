/**
 * Opening hours: formatting for the page, schema.org output, and the "are they open now"
 * sentence. Pure functions with no Astro imports, because the browser runs openingStatus() too.
 */
export const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
export type Day = (typeof DAYS)[number];

export const DAY_LABELS: Record<Day, string> = {
  monday: 'Maandag',
  tuesday: 'Dinsdag',
  wednesday: 'Woensdag',
  thursday: 'Donderdag',
  friday: 'Vrijdag',
  saturday: 'Zaterdag',
  sunday: 'Zondag',
};

/** One row per day. No `opens` or `closes` means closed that day. Times are "16:30". */
export interface DayHours {
  day: Day;
  opens: string;
  closes: string;
}

const isTime = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const minutes = (v: string) => Number(v.slice(0, 2)) * 60 + Number(v.slice(3));

/** The template type keeps a closed day a normal DayHours when this returns false. */
export const isOpenDay = (h: DayHours | undefined): h is DayHours & { opens: `${string}:${string}` } => !!h && isTime(h.opens) && isTime(h.closes);

/** Monday to Sunday, with any day missing from the CMS shown as closed. */
export function fullWeek(rows: readonly { day: string; opens: string; closes: string }[]): DayHours[] {
  return DAYS.map((day) => {
    const row = rows.find((r) => r.day === day);
    return { day, opens: row?.opens.trim() ?? '', closes: row?.closes.trim() ?? '' };
  });
}

/** Weekday and minutes since midnight in the restaurant's own time zone. */
export function amsterdamNow(date: Date): { index: number; minute: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Amsterdam',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return {
    index: DAYS.indexOf(get('weekday').toLowerCase() as Day),
    minute: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

export interface OpeningStatus {
  open: boolean;
  text: string;
}

/** The regular week only: public holidays are not in the data, so the page says so next to it. */
export function openingStatus(week: DayHours[], date: Date): OpeningStatus {
  const { index, minute } = amsterdamNow(date);
  const today = week[index];

  if (isOpenDay(today)) {
    if (minute < minutes(today.opens)) return { open: false, text: `Vandaag open van ${today.opens} tot ${today.closes}` };
    if (minute < minutes(today.closes)) return { open: true, text: `Nu open, tot ${today.closes}` };
  }

  for (let step = 1; step <= 7; step++) {
    const next = week[(index + step) % 7];
    if (!isOpenDay(next)) continue;
    const when = step === 1 ? 'morgen' : DAY_LABELS[next.day].toLowerCase();
    return { open: false, text: `${isOpenDay(today) ? 'Nu gesloten' : 'Vandaag gesloten'}, ${when} open vanaf ${next.opens}` };
  }
  return { open: false, text: 'Momenteel gesloten' };
}

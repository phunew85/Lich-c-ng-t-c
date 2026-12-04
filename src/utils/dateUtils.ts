export interface WeekDayInfo {
  isoDate: string;
  dayName: string;
  shortName: string;
  displayDate: string;
  isWeekend: boolean;
  isToday: boolean;
}

const VIETNAMESE_DAYS = [
  { full: 'Thứ Hai', short: 'T2' },
  { full: 'Thứ Ba', short: 'T3' },
  { full: 'Thứ Tư', short: 'T4' },
  { full: 'Thứ Năm', short: 'T5' },
  { full: 'Thứ Sáu', short: 'T6' },
  { full: 'Thứ Bảy', short: 'T7' },
  { full: 'Chủ Nhật', short: 'CN' },
];

export function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayIso(): string {
  return formatIsoDate(new Date());
}

export function getMondayIso(referenceDate: Date | string = new Date()): string {
  const d = typeof referenceDate === 'string' ? parseLocalDate(referenceDate) : new Date(referenceDate);
  d.setHours(12, 0, 0, 0);
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return formatIsoDate(d);
}

export function addDaysIso(isoDate: string, days: number): string {
  const d = parseLocalDate(isoDate);
  d.setDate(d.getDate() + days);
  return formatIsoDate(d);
}

export function formatDisplayDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

export function formatShortDate(isoDate: string): string {
  const [, m, d] = isoDate.split('-');
  return `${d}/${m}`;
}

export function getWeekDays(weekStartIso: string): WeekDayInfo[] {
  const todayIso = getTodayIso();
  return VIETNAMESE_DAYS.map((dayInfo, idx) => {
    const isoDate = addDaysIso(weekStartIso, idx);
    return {
      isoDate,
      dayName: dayInfo.full,
      shortName: dayInfo.short,
      displayDate: formatDisplayDate(isoDate),
      isWeekend: idx >= 5,
      isToday: isoDate === todayIso,
    };
  });
}

export function getIsoWeekNumber(isoDate: string): number {
  const d = parseLocalDate(isoDate);
  const target = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function getAcademicYear(isoDate: string): string {
  const d = parseLocalDate(isoDate);
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  if (month >= 8) {
    return `${year} - ${year + 1}`;
  }
  return `${year - 1} - ${year}`;
}

export function inferSessionFromTime(startTime: string): 'morning' | 'afternoon' | 'evening' {
  const hour = Number(startTime.split(':')[0] || '8');
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

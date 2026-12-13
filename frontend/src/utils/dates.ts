export function formatDate(date: Date) {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);

  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }

  return date;
}

export function getCalendarDays(month: Date) {
  const firstDay = new Date(month);
  firstDay.setDate(1);
  const days: Date[] = [];

  for (let index = 0; index < 42; index++) {
    const date = new Date(firstDay);
    date.setDate(index - firstDay.getDay() + 1);
    days.push(date);
  }

  return days;
}

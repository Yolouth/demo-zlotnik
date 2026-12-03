import type { AppointmentStatus, Category, ServiceCategory } from '@/data/studio';

export const categoryLabels: Record<Category, string> = {
  Earrings: 'Kolczyki',
  Necklaces: 'Naszyjniki',
  Rings: 'Pierścionki',
};

export const serviceCategoryLabels: Record<ServiceCategory, string> = {
  Repairs: 'Naprawy',
  Bespoke: 'Projekty na zamówienie',
  Care: 'Pielęgnacja',
};

export const statusLabels: Record<AppointmentStatus, string> = {
  Confirmed: 'Potwierdzona',
  Pending: 'Oczekuje',
  Completed: 'Zrealizowana',
  Cancelled: 'Anulowana',
};

const pieceNameLabels: Record<string, string> = {
  'Orbit Studs': 'Kolczyki Orbit', 'Trace Pendant': 'Zawieszka Trace',
  'Segment Ring': 'Pierścionek Segment', 'Ridge Band': 'Obrączka Ridge',
};

const roleLabels: Record<string, string> = {
  'Master Goldsmith': 'Mistrz złotnictwa',
  'Jewelry Designer & Bench Specialist': 'Projektant biżuterii i złotnik',
  'Jewelry Designer': 'Projektant biżuterii',
  'Bench Specialist': 'Złotnik pracujący przy stole',
};

const serviceNameLabels: Record<string, string> = {
  'Goldsmith Service': 'Usługa złotnicza',
  'Appointment Service': 'Wizyta w pracowni',
  'Ring Resizing': 'Zmiana rozmiaru pierścionka',
  'Chain Soldering': 'Lutowanie łańcuszka',
  'Prong & Stone Check': 'Kontrola oprawy i kamieni',
  'Deep Ultrasonic Polish & Care': 'Dogłębne czyszczenie ultradźwiękowe i pielęgnacja',
  'Bespoke / Redesign Consultation': 'Konsultacja projektu na zamówienie lub przeróbki',
  'Bespoke Piece & Ring Sizing Consultation': 'Konsultacja projektu biżuterii i doboru rozmiaru pierścionka',
  'Heirloom Redesign & Gold Evaluation': 'Nowa odsłona rodzinnej biżuterii i wycena złota',
  'Jewelry Repair Drop-Off & Quote': 'Przyjęcie biżuterii do naprawy i wycena',
  'Cleaning, Polishing & Clasp Check': 'Czyszczenie, polerowanie i kontrola zapięcia',
  'Everyday Stacking & Gift Styling': 'Dobór biżuterii do noszenia warstwowo i na prezent',
};

const dayLabels: Record<string, string> = {
  Monday: 'Poniedziałek', Tuesday: 'Wtorek', Wednesday: 'Środa', Thursday: 'Czwartek',
  Friday: 'Piątek', Saturday: 'Sobota', Sunday: 'Niedziela',
  Mon: 'Pon.', Tue: 'Wt.', Wed: 'Śr.', Thu: 'Czw.', Fri: 'Pt.', Sat: 'Sob.', Sun: 'Niedz.',
  'Poniedziałek': 'Poniedziałek', 'Wtorek': 'Wtorek', 'Środa': 'Środa', 'Czwartek': 'Czwartek',
  'Piątek': 'Piątek', 'Sobota': 'Sobota', 'Niedziela': 'Niedziela',
};

export function categoryLabel(value: Category | string): string {
  return categoryLabels[value as Category] ?? value;
}

export function serviceCategoryLabel(value: ServiceCategory | string): string {
  return serviceCategoryLabels[value as ServiceCategory] ?? value;
}

export function statusLabel(value: AppointmentStatus): string {
  return statusLabels[value] ?? value;
}

export function pieceNameLabel(value: string): string {
  return pieceNameLabels[value] ?? value;
}

export function materialLabel(value: string): string {
  return value === '14k solid recycled yellow gold' ? 'Lite żółte złoto próby 585 z recyklingu' : value;
}

export function specialistRoleLabel(value: string): string {
  return roleLabels[value] ?? value;
}

export function serviceNameLabel(value: string): string {
  return serviceNameLabels[value] ?? value;
}

export function dayLabel(value: string): string {
  return dayLabels[value] ?? value;
}

export function isClosedHours(value: string): boolean {
  return ['closed', 'zamknięte', 'zamkniete'].includes(value.trim().toLocaleLowerCase('pl-PL'));
}

export function isMatchingWeekday(day: string, weekday: number): boolean {
  const english = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][weekday];
  const polish = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'][weekday];
  const candidate = day.trim().toLocaleLowerCase('pl-PL');
  return candidate === english.toLocaleLowerCase('pl-PL') || candidate === polish.toLocaleLowerCase('pl-PL');
}

export const polishWeekdayShort = ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So'];

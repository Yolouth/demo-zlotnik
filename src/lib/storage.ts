import { defaultStudioData, type Booking, type Inquiry, type Service, type Specialist, type StudioData } from '@/data/studio';

const STORAGE_KEY = 'lune-gold-atelier:studio-data:v1';
const UPDATE_EVENT = 'lune-gold-atelier:studio-updated';

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function inferredServiceCategory(name: unknown, fallback: Service['category'] = 'Repairs'): Service['category'] {
  const value = String(name ?? '').toLowerCase();
  if (/care|clean|polish|ultrasonic|clasp/.test(value)) return 'Care';
  if (/bespoke|redesign|heirloom|styling|sizing/.test(value)) return 'Bespoke';
  return fallback;
}

function migrateLegacyServices(parsed: Record<string, unknown>): Service[] {
  const legacyCraft = Array.isArray(parsed.craftServices) ? parsed.craftServices as Record<string, unknown>[] : [];
  const legacyAppointments = Array.isArray(parsed.appointmentServices) ? parsed.appointmentServices as Record<string, unknown>[] : [];
  const merged = new Map<string, Service>();

  legacyCraft.forEach((item, index) => {
    const id = String(item.id ?? `legacy-craft-${index}`);
    merged.set(id, {
      id, name: String(item.name ?? 'Usługa złotnicza'), category: (item.category as Service['category']) ?? inferredServiceCategory(item.name),
      price: Number(item.price ?? 0), duration: Number(item.duration ?? 30), description: String(item.description ?? item.note ?? ''),
      note: String(item.note ?? ''), showOnHome: item.active !== false, bookable: item.bookable === true,
    });
  });

  legacyAppointments.forEach((item, index) => {
    const id = String(item.id ?? `legacy-booking-service-${index}`);
    const previous = merged.get(id);
    merged.set(id, {
      id, name: String(item.name ?? previous?.name ?? 'Wizyta w pracowni'), category: (item.category as Service['category']) ?? previous?.category ?? inferredServiceCategory(item.name, 'Bespoke'),
      price: Number(item.price ?? previous?.price ?? 0), duration: Number(item.duration ?? previous?.duration ?? 30),
      description: String(item.description ?? previous?.description ?? ''), note: previous?.note ?? String(item.description ?? ''),
      showOnHome: previous?.showOnHome ?? item.showOnHome === true, bookable: item.active !== false,
    });
  });
  return [...merged.values()];
}

function mergeStudioData(raw: Partial<StudioData> & Record<string, unknown>): StudioData {
  const legacyStudio = (raw.studio && typeof raw.studio === 'object' ? raw.studio : {}) as Partial<StudioData['studioInfo']>;
  const studioInfo = (raw.studioInfo && typeof raw.studioInfo === 'object' ? raw.studioInfo : legacyStudio) as Partial<StudioData['studioInfo']>;
  const rawAppointments = Array.isArray(raw.appointments) ? raw.appointments : Array.isArray(raw.bookings) ? raw.bookings : defaultStudioData.appointments;
  const sourceServices = Array.isArray(raw.services) ? raw.services as Service[] : migrateLegacyServices(raw as Record<string, unknown>);

  const services = sourceServices.map((service, index) => ({
    ...defaultStudioData.services[0],
    ...service,
    id: String(service.id ?? `service-${index + 1}`),
    category: service.category ?? 'Repairs',
    price: Number(service.price ?? 0),
    duration: Number(service.duration ?? 30),
    description: service.description ?? service.note ?? '',
    note: service.note ?? service.description ?? '',
    showOnHome: service.showOnHome ?? true,
    bookable: service.bookable ?? true,
  }));

  const specialists: Specialist[] = (Array.isArray(raw.specialists) ? raw.specialists : defaultStudioData.specialists).map((person) => ({
    ...person,
    availableDays: Array.isArray(person.availableDays) ? person.availableDays : [2, 3, 4, 5, 6],
  }));

  const { craftServices: _legacyCraft, appointmentServices: _legacyAppointmentServices, bookings: _legacyBookings, studio: _legacyStudio, ...canonicalRaw } = raw;

  return {
    ...defaultStudioData,
    ...canonicalRaw,
    pieces: Array.isArray(raw.pieces)
      ? raw.pieces.map((piece) => piece.id === 'trace-pendant' && typeof piece.image === 'string' && piece.image.includes('giva.co')
        ? { ...piece, image: '/images/zawieszka-trace.webp' }
        : piece)
      : defaultStudioData.pieces,
    services,
    specialists,
    appointments: rawAppointments.map((booking: Record<string, unknown>) => ({
      ...booking,
      status: (booking.status as Booking['status']) ?? 'Confirmed',
    })) as Booking[],
    inquiries: Array.isArray(raw.inquiries) ? raw.inquiries : defaultStudioData.inquiries,
    studioInfo: {
      ...defaultStudioData.studioInfo,
      ...studioInfo,
      address: studioInfo.address === '18 Rue des Ateliers, Le Marais, 75003 Paris, France · Demo address'
        ? defaultStudioData.studioInfo.address
        : studioInfo.address ?? defaultStudioData.studioInfo.address,
      hours: Array.isArray(studioInfo.hours) ? studioInfo.hours : defaultStudioData.studioInfo.hours,
      whatsappLink: studioInfo.whatsappLink ?? `https://wa.me/${String(studioInfo.phone ?? defaultStudioData.studioInfo.phone).replace(/\D/g, '')}`,
      announcement: { ...defaultStudioData.studioInfo.announcement, ...(studioInfo.announcement ?? {}) },
    },
  };
}

export function readStudioData(): StudioData {
  if (!isBrowser()) return defaultStudioData;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultStudioData;
    return mergeStudioData(JSON.parse(stored) as Partial<StudioData> & Record<string, unknown>);
  } catch (error) {
    console.warn('Could not read the Lune & Gold browser data store.', error);
    return defaultStudioData;
  }
}

export function writeStudioData(data: StudioData): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: data }));
  } catch (error) {
    console.error('Could not save the Lune & Gold browser data store.', error);
    throw new Error('Nie udało się zapisać zmian w przeglądarce. Sprawdź ilość dostępnego miejsca i spróbuj ponownie.');
  }
}

export function updateStudioData(updater: (current: StudioData) => StudioData): StudioData {
  const next = updater(readStudioData());
  writeStudioData(next);
  return next;
}

export function addBooking(booking: Booking): StudioData {
  return updateStudioData((current) => ({ ...current, appointments: [...current.appointments, booking] }));
}

export function updateBooking(id: string, changes: Partial<Booking>): StudioData {
  return updateStudioData((current) => ({
    ...current,
    appointments: current.appointments.map((booking) => booking.id === id ? { ...booking, ...changes } : booking),
  }));
}

export function addInquiry(inquiry: Inquiry): StudioData {
  return updateStudioData((current) => ({ ...current, inquiries: [...current.inquiries, inquiry] }));
}

export function resetStudioData(): StudioData {
  const fresh = JSON.parse(JSON.stringify(defaultStudioData)) as StudioData;
  writeStudioData(fresh);
  return fresh;
}

export function subscribeToStudioData(callback: (data: StudioData) => void): () => void {
  if (!isBrowser()) return () => undefined;
  const handleUpdate = (event: Event) => {
    const customEvent = event as CustomEvent<StudioData>;
    callback(customEvent.detail ?? readStudioData());
  };
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) callback(readStudioData());
  };
  window.addEventListener(UPDATE_EVENT, handleUpdate);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(UPDATE_EVENT, handleUpdate);
    window.removeEventListener('storage', handleStorage);
  };
}

export function formatPrice(price: number): string {
  return price === 0 ? 'Bezpłatnie' : new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN', maximumFractionDigits: 0 }).format(price);
}

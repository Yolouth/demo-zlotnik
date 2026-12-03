import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Gem,
} from 'lucide-react';
import {
  defaultStudioData,
  type Service,
  type Booking,
  type Specialist,
  type StudioData,
} from '@/data/studio';
import { addBooking, formatPrice, readStudioData, subscribeToStudioData } from '@/lib/storage';
import { isClosedHours, isMatchingWeekday, pieceNameLabel, polishWeekdayShort, serviceNameLabel } from '@/lib/pl';

const TIME_SLOTS = ['10:00', '11:00', '12:30', '14:30', '16:00', '17:00'];

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateKey(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function isStudioDay(date: Date, data?: StudioData): boolean {
  if (!data) return date.getDay() !== 0 && date.getDay() !== 1;
  const schedule = data.studioInfo.hours.find((entry) => isMatchingWeekday(entry.day, date.getDay()));
  return schedule ? !isClosedHours(schedule.hours) : date.getDay() !== 0 && date.getDay() !== 1;
}

function timeSlotsForDate(value: string, data: StudioData): string[] {
  if (!value) return TIME_SLOTS;
  const date = parseDateKey(value);
  const schedule = data.studioInfo.hours.find((entry) => isMatchingWeekday(entry.day, date.getDay()));
  if (!schedule || isClosedHours(schedule.hours)) return [];
  const times = schedule.hours.match(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/);
  if (!times) return TIME_SLOTS;
  return TIME_SLOTS.filter((time) => time >= times[1] && time < times[2]);
}

function specialistWorksOn(person: Specialist, date: string): boolean {
  return person.availableDays.includes(parseDateKey(date).getDay());
}

function activeAppointment(booking: Booking): boolean {
  return booking.status !== 'Cancelled' && booking.status !== 'Completed';
}

function firstAvailableDate(): string {
  const candidate = new Date();
  candidate.setHours(0, 0, 0, 0);
  for (let offset = 0; offset < 45; offset += 1) {
    const date = new Date(candidate);
    date.setDate(candidate.getDate() + offset);
    if (isStudioDay(date)) return dateKey(date);
  }
  return dateKey(candidate);
}

function formatDate(value: string, options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' }): string {
  if (!value) return 'Wybierz datę';
  const formatted = parseDateKey(value).toLocaleDateString('pl-PL', options);
  return formatted.replace(/^./, (letter) => letter.toLocaleUpperCase('pl-PL'));
}

function isPastTime(date: string, time: string): boolean {
  if (date !== dateKey(new Date())) return false;
  const [hour, minute] = time.split(':').map(Number);
  const slot = new Date();
  slot.setHours(hour, minute, 0, 0);
  return slot <= new Date();
}

function availableSpecialists(data: StudioData, date: string) {
  if (!date) return [];
  return data.specialists.filter((person) => specialistWorksOn(person, date));
}

function specialistForSlot(data: StudioData, date: string, time: string) {
  return availableSpecialists(data, date).find((person) => !data.appointments.some(
    (booking) => booking.date === date && booking.time === time && booking.specialistId === person.id && activeAppointment(booking),
  )) ?? null;
}

function slotIsBooked(data: StudioData, date: string, time: string): boolean {
  const eligible = availableSpecialists(data, date);
  if (eligible.length === 0) return true;
  return eligible.every((person) => data.appointments.some(
    (booking) => booking.date === date && booking.time === time && booking.specialistId === person.id && activeAppointment(booking),
  ));
}

function StepLabel({ number, label, active, complete }: { number: string; label: string; active: boolean; complete: boolean }) {
  return (
    <div className={`booking-step ${active ? 'active' : ''} ${complete ? 'complete' : ''}`}>
      <span className="step-number">{complete ? <Check size={13} /> : number}</span>
      <span>{label}</span>
    </div>
  );
}

export default function BookingWidget() {
  const [data, setData] = useState<StudioData>(defaultStudioData);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedDate, setSelectedDate] = useState(firstAvailableDate);
  const [selectedTime, setSelectedTime] = useState('');
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    setData(readStudioData());
    return subscribeToStudioData(setData);
  }, []);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const pieceId = query.get('piece');
    if (!pieceId) return;
    const piece = readStudioData().pieces.find((item) => item.id === pieceId);
    if (piece) {
      setSelectedServiceId('bespoke-sizing');
      const notes = document.querySelector<HTMLTextAreaElement>('#booking-notes');
      if (notes) notes.value = `Chcę porozmawiać o modelu: ${pieceNameLabel(piece.name)}.`;
    }
  }, []);

  const selectedService = useMemo(
    () => data.services.find((service) => service.id === selectedServiceId && service.bookable) ?? null,
    [data.services, selectedServiceId],
  );

  const monthLabel = calendarMonth.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' }).replace(/^./, (letter) => letter.toLocaleUpperCase('pl-PL'));
  const dayCount = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
  const firstWeekday = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).getDay();
  const calendarCells = [
    ...Array.from({ length: firstWeekday }, (_, index) => ({ key: `blank-${index}`, day: null as number | null })),
    ...Array.from({ length: dayCount }, (_, index) => ({ key: `day-${index + 1}`, day: index + 1 })),
  ];
  const minMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const canGoBack = calendarMonth > minMonth;
  const availableTimeSlots = timeSlotsForDate(selectedDate, data);

  const completedSteps = {
    service: Boolean(selectedService),
    date: Boolean(selectedDate && selectedTime),
  };
  const activeStep = !completedSteps.service ? 1 : !completedSteps.date ? 2 : 3;

  function changeMonth(delta: number) {
    setCalendarMonth((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));
    setSelectedDate('');
    setSelectedTime('');
    setConfirmedBooking(null);
  }

  function chooseDate(value: string) {
    setSelectedDate(value);
    setSelectedTime('');
    setConfirmedBooking(null);
  }

  function chooseTime(value: string) {
    setSelectedTime(value);
    setConfirmedBooking(null);
    setError('');
  }

  function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!selectedService) {
      setError('Najpierw wybierz rodzaj wizyty.');
      return;
    }
    if (!selectedDate || !selectedTime) {
      setError('Wybierz dostępną datę i godzinę.');
      return;
    }
    if (isPastTime(selectedDate, selectedTime) || slotIsBooked(data, selectedDate, selectedTime)) {
      setError('Ten termin nie jest już dostępny. Wybierz inną godzinę.');
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const clientName = String(formData.get('clientName') ?? '').trim();
    const phone = String(formData.get('phone') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const notes = String(formData.get('notes') ?? '').trim();

    if (!clientName || !phone || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Podaj imię i nazwisko, numer telefonu oraz prawidłowy adres e-mail.');
      return;
    }

    const assignedSpecialist = specialistForSlot(data, selectedDate, selectedTime);
    if (!assignedSpecialist) {
      setError('Nie ma już dostępnego terminu o tej godzinie. Wybierz inną porę.');
      return;
    }

    const booking: Booking = {
      id: `LGA-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`,
      serviceId: selectedService.id,
      serviceName: serviceNameLabel(selectedService.name),
      specialistId: assignedSpecialist.id,
      specialistName: assignedSpecialist.name,
      date: selectedDate,
      time: selectedTime,
      duration: selectedService.duration,
      price: selectedService.price,
      clientName,
      phone,
      email,
      notes,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
    };

    try {
      const updated = addBooking(booking);
      setData(updated);
      setConfirmedBooking(booking);
      form.reset();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Nie udało się zapisać wizyty. Spróbuj ponownie.');
    }
  }

  return (
    <div className="booking-shell">
      <div className="booking-progress" aria-label="Postęp rezerwacji">
        <StepLabel number="1" label="Usługa" active={activeStep === 1} complete={completedSteps.service} />
        <span className="progress-line" />
        <StepLabel number="2" label="Data i godzina" active={activeStep === 2} complete={completedSteps.date} />
        <span className="progress-line" />
        <StepLabel number="3" label="Potwierdzenie" active={activeStep === 3} complete={Boolean(confirmedBooking)} />
      </div>

      <div className="booking-grid">
        <section className="booking-column service-column">
          <div className="booking-column-heading"><span className="column-kicker">01 / RODZAJ WIZYTY</span><h2>Wybierz usługę</h2><p>Wybierz, czemu poświęcimy czas podczas spotkania. Specjalistę dobierzemy automatycznie.</p></div>
          <div className="service-options">
            {data.services.filter((service) => service.bookable).map((service: Service) => (
              <button
                className={`service-option ${selectedServiceId === service.id ? 'selected' : ''}`}
                key={service.id}
                type="button"
                onClick={() => { setSelectedServiceId(service.id); setConfirmedBooking(null); setError(''); }}
                aria-pressed={selectedServiceId === service.id}
              >
                <span className="service-option-top"><span className="service-option-name">{serviceNameLabel(service.name)}</span><span className="selection-dot" /></span>
                <span className="service-option-foot"><span><Clock3 size={13} /> {service.duration} min</span><strong>{formatPrice(service.price)}</strong></span>
                <span className="service-option-description">{service.description}</span>
              </button>
            ))}
            {data.services.filter((service) => service.bookable).length === 0 && <p className="empty-service-note">Rezerwacja wizyt online jest chwilowo niedostępna. Skontaktuj się z pracownią.</p>}
          </div>
        </section>

        <section className="booking-column date-column">
          <div className="booking-column-heading"><span className="column-kicker">02 / WYBIERZ TERMIN</span><h2>Data i godzina</h2><p>Przyjmujemy od wtorku do soboty.</p></div>
          <div className="calendar-card">
            <div className="calendar-header">
              <strong>{monthLabel}</strong>
              <div className="calendar-controls">
                <button type="button" onClick={() => changeMonth(-1)} disabled={!canGoBack} aria-label="Poprzedni miesiąc"><ChevronLeft size={17} /></button>
                <button type="button" onClick={() => changeMonth(1)} aria-label="Następny miesiąc"><ChevronRight size={17} /></button>
              </div>
            </div>
            <div className="calendar-grid calendar-weekdays">
              {polishWeekdayShort.map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}
            </div>
            <div className="calendar-grid calendar-days">
              {calendarCells.map((cell) => {
                if (cell.day === null) return <span className="calendar-blank" key={cell.key} />;
                const date = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), cell.day);
                const value = dateKey(date);
                const dayHasSpecialist = data.specialists.some((person) => person.availableDays.includes(date.getDay()));
                const disabled = value < dateKey(new Date()) || !isStudioDay(date, data) || !dayHasSpecialist;
                const selected = selectedDate === value;
                return (
                  <button
                    type="button"
                    className={`calendar-day ${selected ? 'selected' : ''} ${disabled ? 'disabled' : ''}`}
                    key={cell.key}
                    disabled={disabled}
                    onClick={() => chooseDate(value)}
                    aria-label={formatDate(value, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                    aria-pressed={selected}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>
            <div className="calendar-legend"><span><i className="legend-dot available" /> Dostępne</span><span><i className="legend-dot unavailable" /> Nieczynne / minione</span></div>
          </div>

          <div className="time-select">
            <div className="time-select-header"><span>Dostępne godziny</span><span>{selectedDate ? formatDate(selectedDate, { month: 'short', day: 'numeric' }) : 'Wybierz datę'}</span></div>
            <div className="time-grid">
              {availableTimeSlots.map((time) => {
                const booked = selectedDate ? slotIsBooked(data, selectedDate, time) : false;
                const past = isPastTime(selectedDate, time);
                const disabled = !selectedDate || booked || past;
                return (
                  <button
                    type="button"
                    className={`time-slot ${selectedTime === time ? 'selected' : ''} ${disabled ? 'disabled' : ''}`}
                    key={time}
                    disabled={disabled}
                    onClick={() => chooseTime(time)}
                    aria-pressed={selectedTime === time}
                    title={booked ? 'Termin jest już zajęty' : past ? 'Ten termin już minął' : `Wybierz godzinę ${time}`}
                  >
                    {time}
                    {booked && <span className="slot-status">Zarezerwowane</span>}
                  </button>
                );
              })}
            </div>
            <p className="availability-note">Godziny podano według czasu lokalnego w Paryżu (CET/CEST). W dni wolne oraz poza godzinami pracy pracowni rezerwacja nie jest dostępna.</p>
          </div>
        </section>

        <section className="booking-column summary-column">
          <div className="booking-column-heading"><span className="column-kicker">03 / TWOJA WIZYTA</span><h2>Podsumowanie i potwierdzenie</h2><p>Uzupełnij kilka informacji, zanim Cię powitamy.</p></div>
          <div className="booking-summary">
            <div className="summary-top"><span><Gem size={16} /> Twoja wizyta</span><span className="summary-tag">WIZYTA W PRACOWNI</span></div>
            <div className="summary-main-service">{selectedService ? serviceNameLabel(selectedService.name) : 'Wybrana usługa'}</div>
            <dl className="summary-list">
              <div><dt>Data</dt><dd>{selectedDate ? formatDate(selectedDate) : 'Do wyboru'}</dd></div>
              <div><dt>Godzina</dt><dd>{selectedTime || 'Do wyboru'}</dd></div>
              <div><dt>Czas trwania</dt><dd>{selectedService ? `${selectedService.duration} min` : '—'}</dd></div>
            </dl>
            <div className="summary-total"><span>Cena wizyty</span><strong>{selectedService ? formatPrice(selectedService.price) : '—'}</strong></div>
          </div>

          {confirmedBooking ? (
            <div className="booking-confirmation" role="status">
              <div className="confirmation-icon"><CheckCircle2 size={26} strokeWidth={1.4} /></div>
              <p className="eyebrow">Termin został dla Ciebie zarezerwowany</p>
              <h3>Dziękujemy, {confirmedBooking.clientName.split(' ')[0]}.</h3>
              <p>Twoja wizyta w pracowni została potwierdzona na dzień <strong>{formatDate(confirmedBooking.date)}</strong> o <strong>{confirmedBooking.time}</strong>.</p>
              <div className="booking-reference"><span>NUMER REZERWACJI</span><strong>{confirmedBooking.id}</strong></div>
              <p className="confirmation-note">Potwierdzenie zostałoby wysłane na adres {confirmedBooking.email}. W wersji demonstracyjnej rezerwacje są zapisywane tylko w tej przeglądarce.</p>
              <button type="button" className="text-link" onClick={() => setConfirmedBooking(null)}>Umów kolejną wizytę <ArrowRight size={15} /></button>
            </div>
          ) : (
            <form className="booking-form" onSubmit={submitBooking}>
              <label className="field"><span>Imię i nazwisko</span><input name="clientName" type="text" placeholder="Imię i nazwisko" autoComplete="name" required /></label>
              <div className="field-row">
                <label className="field"><span>Telefon / WhatsApp</span><input name="phone" type="tel" placeholder="+33 …" autoComplete="tel" required /></label>
                <label className="field"><span>Adres e-mail</span><input name="email" type="email" placeholder="ty@adres.pl" autoComplete="email" required /></label>
              </div>
              <label className="field"><span>Uwagi <em>opcjonalnie</em></span><textarea id="booking-notes" name="notes" rows={3} placeholder="Rozmiar pierścionka, biżuteria do naprawy lub inne ważne informacje…" /></label>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="button button-dark confirm-button" type="submit" disabled={!selectedService || !selectedDate || !selectedTime}>
                Potwierdź wizytę <ArrowRight size={16} />
              </button>
              <p className="booking-smallprint">Na tym etapie nie pobieramy płatności. Koszt naprawy potwierdzimy z Tobą przed rozpoczęciem prac.</p>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

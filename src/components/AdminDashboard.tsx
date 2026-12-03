import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import {
  CalendarDays, Check, CheckCircle2, ChevronDown, Clock3, Gem, ImagePlus,
  LogOut, Menu, Pencil, Plus, RotateCcw, Save, Search, Settings2,
  ShieldCheck, Sparkles, Trash2, X,
} from 'lucide-react';
import {
  defaultStudioData,
  type AppointmentStatus,
  type Booking,
  type Category,
  type Piece,
  type Service,
  type ServiceCategory,
  type StudioData,
  type StudioInfo,
} from '@/data/studio';
import { formatPrice, readStudioData, resetStudioData, subscribeToStudioData, updateBooking, updateStudioData } from '@/lib/storage';
import { categoryLabel, dayLabel, isClosedHours, materialLabel, pieceNameLabel, serviceCategoryLabel, serviceNameLabel, statusLabel } from '@/lib/pl';

type TabId = 'appointments' | 'services' | 'pieces' | 'settings';
type ServiceDraft = Omit<Service, 'id'> & { id?: string };
type PieceDraft = Omit<Piece, 'id'> & { id?: string };

const PASSWORD = 'lune123';
const STATUS_VALUES: AppointmentStatus[] = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
const EMPTY_SERVICE: ServiceDraft = {
  name: '', category: 'Repairs', price: 0, duration: 30, description: '', note: '', showOnHome: true, bookable: true,
};
const EMPTY_PIECE: PieceDraft = {
  number: '05', name: '', category: 'Rings', price: 0, image: '', imageAlt: '', material: 'Lite żółte złoto próby 585 z recyklingu',
  details: '', finish: '', sizing: '',
};

function slugify(value: string): string {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `item-${Date.now()}`;
}

function uniqueId(name: string, existingIds: string[]): string {
  const base = slugify(name);
  let candidate = base;
  let suffix = 2;
  while (existingIds.includes(candidate)) candidate = `${base}-${suffix++}`;
  return candidate;
}

function formatDate(value: string): string {
  if (!value) return '—';
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('pl-PL', { day: '2-digit', month: 'short', year: 'numeric' });
}

function currency(value: number): string {
  return formatPrice(value);
}

function isUpcoming(booking: Booking): boolean {
  return booking.date >= new Date().toISOString().slice(0, 10) && booking.status !== 'Completed' && booking.status !== 'Cancelled';
}

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Nie udało się odczytać pliku graficznego.'));
    reader.onload = async () => {
      try {
        const image = new Image();
        image.src = String(reader.result);
        await image.decode();
        const maxEdge = 1200;
        const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.naturalWidth * scale);
        canvas.height = Math.round(image.naturalHeight * scale);
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Przetwarzanie zdjęć nie jest dostępne w tej przeglądarce.');
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      } catch {
        resolve(String(reader.result));
      }
    };
    reader.readAsDataURL(file);
  });
}

function StatusPill({ status }: { status: AppointmentStatus }) {
  return <span className={`admin-status status-${status.toLowerCase()}`}>{statusLabel(status)}</span>;
}

function Field({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return <label className={`admin-field ${className}`}><span>{label}</span>{children}</label>;
}

function MetricCard({ label, value, note, icon }: { label: string; value: number; note: string; icon: ReactNode }) {
  return (
    <article className="admin-metric-card">
      <div className="admin-metric-icon">{icon}</div>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{note}</span>
    </article>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState<StudioData>(defaultStudioData);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState<TabId>('appointments');
  const [statusFilter, setStatusFilter] = useState('All');
  const [appointmentQuery, setAppointmentQuery] = useState('');
  const [serviceEditorOpen, setServiceEditorOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceDraft, setServiceDraft] = useState<ServiceDraft>(EMPTY_SERVICE);
  const [pieceEditorOpen, setPieceEditorOpen] = useState(false);
  const [pieceDraft, setPieceDraft] = useState<PieceDraft>(EMPTY_PIECE);
  const [pieceFile, setPieceFile] = useState('');
  const [studioDraft, setStudioDraft] = useState<StudioInfo>(defaultStudioData.studioInfo);
  const [toast, setToast] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    setData(readStudioData());
    setStudioDraft(readStudioData().studioInfo);
    setIsAuthenticated(sessionStorage.getItem('lga-admin-demo-auth') === 'true');
    return subscribeToStudioData((next) => {
      setData(next);
      setStudioDraft(next.studioInfo);
    });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const sortedAppointments = useMemo(() => [...data.appointments].sort((a, b) => {
    const priority = Number(isUpcoming(b)) - Number(isUpcoming(a));
    if (priority !== 0) return priority;
    const first = `${a.date} ${a.time}`;
    const second = `${b.date} ${b.time}`;
    return first.localeCompare(second);
  }), [data.appointments]);

  const filteredAppointments = useMemo(() => {
    const query = appointmentQuery.trim().toLowerCase();
    return sortedAppointments.filter((booking) => {
      const matchesStatus = statusFilter === 'All' || booking.status === statusFilter;
      const matchesQuery = !query || [booking.id, booking.clientName, booking.phone, booking.serviceName, booking.notes]
        .some((value) => value.toLowerCase().includes(query));
      return matchesStatus && matchesQuery;
    });
  }, [appointmentQuery, sortedAppointments, statusFilter]);

  const metrics = useMemo(() => ({
    upcoming: data.appointments.filter(isUpcoming).length,
    pending: data.appointments.filter((booking) => booking.status === 'Pending').length,
    repair: data.appointments.filter((booking) => /repair|redesign|heirloom/i.test(`${booking.serviceName} ${booking.serviceId}`) && booking.status !== 'Cancelled' && booking.status !== 'Completed').length,
  }), [data.appointments]);

  function notify(message: string) {
    setToast(message);
  }

  function handleLogin(event?: FormEvent) {
    event?.preventDefault();
    if (password !== PASSWORD) {
      setLoginError('Podane hasło nie jest zgodne z kodem demonstracyjnym.');
      return;
    }
    sessionStorage.setItem('lga-admin-demo-auth', 'true');
    setIsAuthenticated(true);
    setLoginError('');
  }

  function logout() {
    sessionStorage.removeItem('lga-admin-demo-auth');
    setIsAuthenticated(false);
    setPassword('');
  }

  function handleReset() {
    const accepted = window.confirm('Zresetować wszystkie dane demonstracyjne zapisane lokalnie? Zmiany w katalogu, ustawienia pracowni i wizyty zostaną zastąpione pierwotnymi przykładowymi danymi.');
    if (!accepted) return;
    const fresh = resetStudioData();
    setData(fresh);
    setStudioDraft(fresh.studioInfo);
    setActiveTab('appointments');
    notify('Dane demonstracyjne zostały zresetowane.');
  }

  function changeAppointmentStatus(booking: Booking, status: AppointmentStatus) {
    updateBooking(booking.id, { status });
    notify(`Wizyta ${booking.id}: status zmieniono na „${statusLabel(status).toLowerCase()}”.`);
  }

  function updateService(id: string, patch: Partial<Service>) {
    const next = updateStudioData((current) => ({
      ...current,
      services: current.services.map((service) => service.id === id ? { ...service, ...patch } : service),
    }));
    setData(next);
  }

  function openServiceEditor(service?: Service) {
    setServiceDraft(service ? { ...service, name: serviceNameLabel(service.name) } : { ...EMPTY_SERVICE });
    setEditingServiceId(service?.id ?? null);
    setServiceEditorOpen(true);
  }

  function saveService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') ?? '').trim();
    if (!name) return;
    const record: Service = {
      id: editingServiceId ?? uniqueId(name, data.services.map((item) => item.id)),
      name,
      category: String(formData.get('category')) as ServiceCategory,
      price: Math.max(0, Number(formData.get('price') ?? 0)),
      duration: Math.max(5, Number(formData.get('duration') ?? 30)),
      description: String(formData.get('description') ?? '').trim(),
      note: String(formData.get('note') ?? '').trim(),
      showOnHome: serviceDraft.showOnHome,
      bookable: serviceDraft.bookable,
    };
    const next = updateStudioData((current) => ({
      ...current,
      services: editingServiceId
        ? current.services.map((item) => item.id === editingServiceId ? record : item)
        : [...current.services, record],
    }));
    setData(next);
    setServiceEditorOpen(false);
    setEditingServiceId(null);
    notify(editingServiceId ? 'Usługa została zaktualizowana.' : 'Dodano nową usługę.');
  }

  function deleteService(id: string) {
    const accepted = window.confirm('Usunąć tę usługę z listy na stronie głównej i z opcji rezerwacji?');
    if (!accepted) return;
    const next = updateStudioData((current) => ({ ...current, services: current.services.filter((service) => service.id !== id) }));
    setData(next);
    notify('Usługa została usunięta.');
  }

  async function handlePieceFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Wybierz plik graficzny.');
      return;
    }
    try {
      const image = await readImageAsDataUrl(file);
      setPieceDraft((current) => ({ ...current, image, imageAlt: current.imageAlt || `${current.name || 'Biżuteria'} w kolekcji` }));
      setPieceFile(file.name);
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Nie udało się przesłać zdjęcia.');
    }
  }

  function savePiece(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    if (!name) return;
    const record: Piece = {
      id: uniqueId(name, data.pieces.map((item) => item.id)), number: String(form.get('number') ?? '').trim() || String(data.pieces.length + 1).padStart(2, '0'),
      name, category: String(form.get('category')) as Category, price: Math.max(0, Number(form.get('price') ?? 0)),
      image: pieceDraft.image || String(form.get('imageUrl') ?? '').trim(),
      imageAlt: String(form.get('imageAlt') ?? '').trim() || `${name} w kolekcji Lune & Gold`,
      material: String(form.get('material') ?? '').trim(), details: String(form.get('details') ?? '').trim(),
      finish: String(form.get('finish') ?? '').trim(), sizing: String(form.get('sizing') ?? '').trim(),
    };
    if (!record.image) {
      notify('Dodaj adres URL zdjęcia lub prześlij plik graficzny produktu.');
      return;
    }
    const next = updateStudioData((current) => ({ ...current, pieces: [...current.pieces, record] }));
    setData(next);
    setPieceEditorOpen(false);
    setPieceDraft({ ...EMPTY_PIECE, number: String(next.pieces.length + 1).padStart(2, '0') });
    setPieceFile('');
    notify(`Dodano „${name}” do kolekcji.`);
  }

  function deletePiece(piece: Piece) {
    const name = pieceNameLabel(piece.name);
    if (!window.confirm(`Usunąć „${name}” z kolekcji na stronie?`)) return;
    const next = updateStudioData((current) => ({ ...current, pieces: current.pieces.filter((item) => item.id !== piece.id) }));
    setData(next);
    notify(`Usunięto „${name}”.`);
  }

  function saveStudioSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const studioInfo: StudioInfo = {
      ...studioDraft,
      name: String(form.get('studioName') ?? '').trim(),
      phone: String(form.get('phone') ?? '').trim(),
      whatsappLink: String(form.get('whatsappLink') ?? '').trim(),
      email: String(form.get('email') ?? '').trim(),
      address: String(form.get('address') ?? '').trim(),
      hours: studioDraft.hours.map((entry, index) => ({
        day: String(form.get(`day-${index}`) ?? dayLabel(entry.day)).trim(),
        hours: String(form.get(`hours-${index}`) ?? entry.hours).trim(),
      })),
      announcement: {
        enabled: form.get('announcementEnabled') === 'on',
        text: String(form.get('announcementText') ?? '').trim(),
      },
    };
    const next = updateStudioData((current) => ({ ...current, studioInfo }));
    setData(next);
    setStudioDraft(studioInfo);
    notify('Ustawienia pracowni zostały zapisane na stronie.');
  }

  const tabs: { id: TabId; label: string; detail: string; icon: ReactNode }[] = [
    { id: 'appointments', label: 'Wizyty', detail: 'Rezerwacje i zapytania', icon: <CalendarDays size={17} /> },
    { id: 'services', label: 'Usługi i cennik', detail: 'Naprawy i konsultacje', icon: <Settings2 size={17} /> },
    { id: 'pieces', label: 'Biżuteria', detail: 'Kolekcja i portfolio', icon: <Gem size={17} /> },
    { id: 'settings', label: 'Ustawienia pracowni', detail: 'Kontakt i komunikaty', icon: <Sparkles size={17} /> },
  ];

  if (!isAuthenticated) {
    return (
      <div className="admin-login-page min-w-0 max-w-full overflow-x-hidden">
        <div className="admin-login-top">
          <a className="admin-wordmark" href="/">LUNE <i>&</i> GOLD <span>ATELIER</span></a>
          <a className="admin-live-link" href="/">Wróć na stronę</a>
        </div>
        <div className="admin-login-layout">
          <div className="admin-login-image">
            <img src="https://www.deorra.com/deorra_craftsmanship_workshop_1772844472004.png" alt="Dłonie złotnika precyzyjnie pracujące przy złotniczym stole" />
            <div className="admin-login-image-shade" />
            <div className="admin-login-image-copy"><span>PRACOWNIA OD KUCHNI</span><h1>Dobra praca<br /><em>zaczyna się tutaj.</em></h1></div>
            <span className="admin-login-image-caption">PANEL WŁAŚCICIELA · WERSJA DEMO</span>
          </div>
          <div className="admin-login-card-wrap">
            <div className="admin-login-card">
              <div className="admin-login-mark"><Gem size={21} strokeWidth={1.35} /></div>
              <p className="admin-eyebrow">DOSTĘP WŁAŚCICIELA</p>
              <h2>Witaj ponownie<br /><em>w pracowni.</em></h2>
              <p className="admin-login-intro">Zaloguj się, aby zarządzać wizytami, rozwijać kolekcję i aktualizować informacje o pracowni.</p>
              <form onSubmit={handleLogin} className="admin-login-form">
                <Field label="Hasło demonstracyjne"><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Wpisz hasło do pracowni" autoComplete="current-password" /></Field>
                {loginError && <p className="admin-form-error" role="alert">{loginError}</p>}
                <button className="admin-primary-button" type="submit">Zaloguj do panelu</button>
              </form>
              <div className="admin-demo-hint"><span>KOD DOSTĘPU DEMO</span><strong>lune123</strong><small>Podczas prezentacji możesz skorzystać z logowania jednym kliknięciem.</small></div>
              <button type="button" className="admin-demo-button" onClick={() => { sessionStorage.setItem('lga-admin-demo-auth', 'true'); setIsAuthenticated(true); setLoginError(''); }}>Zaloguj demo</button>
              <p className="admin-login-footnote"><ShieldCheck size={13} /> Dostęp wyłącznie demonstracyjny. Nie skonfigurowano uwierzytelniania po stronie serwera.</p>
            </div>
          </div>
        </div>
        <div className="admin-login-bottom"><span>© {new Date().getFullYear()} LUNE & GOLD ATELIER</span><span>TWORZONE RĘCZNIE, ZARZĄDZANE Z UWAGĄ</span></div>
      </div>
    );
  }

  function selectTab(tab: TabId) {
    if (mobileNavOpen && activeTab !== tab) window.scrollTo({ top: 0, behavior: 'instant' });
    setActiveTab(tab);
    setMobileNavOpen(false);
  }

  const tabButtons = tabs.map((tab, index) => (
    <button type="button" key={tab.id} className={`admin-nav-item ${activeTab === tab.id ? 'active' : ''}`} onClick={() => selectTab(tab.id)}>
      <span className="admin-nav-icon">{tab.icon}</span>
      <span className="admin-nav-copy"><strong>{tab.label}</strong><small>{tab.detail}</small></span>
      <span className="admin-nav-index">0{index + 1}</span>
    </button>
  ));

  return (
    <div className="admin-dashboard min-w-0 max-w-full overflow-x-hidden">
      <header className="admin-topbar">
        <div className="admin-topbar-brand">
          <a className="admin-wordmark" href="/">LUNE <i>&</i> GOLD <span>ATELIER</span></a>
          <span className="admin-topbar-divider" />
          <span className="admin-workspace-label">PANEL WŁAŚCICIELA</span>
        </div>
        <div className="admin-topbar-actions">
          <a className="admin-outline-button" href="/" target="_blank" rel="noreferrer">Zobacz stronę na żywo</a>
          <button type="button" className="admin-reset-button" onClick={handleReset}><RotateCcw size={14} /> Resetuj demo</button>
          <button type="button" className="admin-logout-button" onClick={logout} aria-label="Wyloguj"><LogOut size={16} /></button>
          <button type="button" className="admin-mobile-menu-button" onClick={() => setMobileNavOpen((value) => !value)} aria-label={mobileNavOpen ? 'Zamknij menu panelu' : 'Otwórz menu panelu'} aria-expanded={mobileNavOpen} aria-controls="admin-mobile-nav">{mobileNavOpen ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
        <nav className="admin-sidebar-nav admin-mobile-nav" id="admin-mobile-nav" aria-label="Sekcje zarządzania" hidden={!mobileNavOpen}>
          {tabButtons}
        </nav>
      </header>

      <div className="admin-dashboard-shell">
        <aside className="admin-sidebar">
          <div className="admin-sidebar-top">
            <p className="admin-eyebrow">ZARZĄDZANIE PRACOWNIĄ</p>
            <h2>Wszystko<br /><em>na swoim miejscu.</em></h2>
          </div>
          <nav className="admin-sidebar-nav" aria-label="Sekcje zarządzania">
            {tabButtons}
          </nav>
          <div className="admin-sidebar-card">
            <span className="admin-sidebar-card-icon"><Sparkles size={15} /></span>
            <strong>Stworzony z myślą o detalach.</strong>
            <p>Zmiany są zapisywane w tej przeglądarce i widoczne na wszystkich stronach demonstracyjnych.</p>
          </div>
          <div className="admin-sidebar-bottom"><span className="admin-presence-dot" /> LOKALNE DANE DEMO <span>·</span> v1.0</div>
        </aside>

        <main className="admin-main">
          <div className="admin-page-heading">
            <div>
              <p className="admin-eyebrow">{tabs.find((tab) => tab.id === activeTab)?.detail.toUpperCase()}</p>
              <h1>{activeTab === 'appointments' ? 'Wizyty' : activeTab === 'services' ? 'Usługi i cennik' : activeTab === 'pieces' ? 'Biżuteria' : 'Ustawienia pracowni'}</h1>
              <p className="admin-page-subtitle">{activeTab === 'appointments' ? 'Przejrzysty podgląd każdej wizyty, prośby i naprawy.' : activeTab === 'services' ? 'Dbaj o aktualność oferty pracowni i wygodną rezerwację usług.' : activeTab === 'pieces' ? 'Twórz kolekcję, którą odwiedzający poznają na stronie głównej.' : 'Dbaj o spójność informacji o pracowni na każdej podstronie.'}</p>
            </div>
            <div className="admin-page-context"><span>TWOJA PRACOWNIA</span><strong>{data.studioInfo.name}</strong><small>Ostatnia synchronizacja: teraz · Pamięć przeglądarki</small></div>
          </div>

          {activeTab === 'appointments' && (
            <section className="admin-tab-content">
              <div className="admin-metric-grid">
                <MetricCard label="Nadchodzące wizyty" value={metrics.upcoming} note="Potwierdzone lub oczekujące na odpowiedź" icon={<CalendarDays size={18} />} />
                <MetricCard label="Oczekujące na potwierdzenie" value={metrics.pending} note="Wymagają odpowiedzi pracowni" icon={<Clock3 size={18} />} />
                <MetricCard label="Prośby o naprawę i przeróbkę" value={metrics.repair} note="Pielęgnacja, naprawy i przeróbki pamiątek rodzinnych" icon={<Gem size={18} />} />
              </div>
              <div className="admin-section-card">
                <div className="admin-section-card-heading">
                  <div><p className="admin-eyebrow">REJESTR WIZYT</p><h2>Wszystkie rezerwacje <span>{data.appointments.length}</span></h2></div>
                  <div className="admin-table-tools">
                    <label className="admin-search"><Search size={15} /><input value={appointmentQuery} onChange={(event) => setAppointmentQuery(event.target.value)} placeholder="Szukaj klientów, usług…" /></label>
                    <label className="admin-select-wrap"><span className="sr-only">Filtruj według statusu</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="All">Wszystkie</option>{STATUS_VALUES.map((status) => <option key={status} value={status}>{statusLabel(status)}</option>)}</select><ChevronDown size={14} /></label>
                  </div>
                </div>
                <div className="admin-table-wrap" role="region" aria-label="Tabela rezerwacji" tabIndex={0}>
                  <table className="admin-appointments-table">
                    <thead><tr><th>Numer rezerwacji</th><th>Klient</th><th>Usługa</th><th>Data i godzina</th><th>Uwagi</th><th>Status</th><th>Działania</th></tr></thead>
                    <tbody>
                      {filteredAppointments.map((booking) => (
                        <tr key={booking.id}>
                          <td><strong className="admin-ref">{booking.id}</strong></td>
                          <td><div className="admin-client-cell"><strong>{booking.clientName}</strong><a href={`tel:${booking.phone.replace(/\s/g, '')}`}>{booking.phone}</a><a href={`mailto:${booking.email}`}>{booking.email}</a></div></td>
                          <td><strong className="admin-table-primary">{serviceNameLabel(booking.serviceName)}</strong><small>{booking.duration} min · {currency(booking.price)}</small></td>
                          <td><strong>{formatDate(booking.date)}</strong><small>{booking.time}</small></td>
                          <td><span className="admin-note-cell" title={booking.notes || 'Brak uwag'}>{booking.notes || '—'}</span></td>
                          <td><StatusPill status={booking.status} /></td>
                          <td>
                            <div className="admin-row-actions">
                              {booking.status === 'Pending' && <button type="button" className="admin-action-confirm" onClick={() => changeAppointmentStatus(booking, 'Confirmed')}><Check size={13} /> Potwierdź</button>}
                              {booking.status !== 'Completed' && booking.status !== 'Cancelled' && <button type="button" className="admin-action-complete" onClick={() => changeAppointmentStatus(booking, 'Completed')}>Zrealizuj</button>}
                              {booking.status !== 'Cancelled' && booking.status !== 'Completed' && <button type="button" className="admin-action-cancel" onClick={() => changeAppointmentStatus(booking, 'Cancelled')}>Anuluj</button>}
                              {(booking.status === 'Cancelled' || booking.status === 'Completed') && <span className="admin-no-actions">Brak działań</span>}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {filteredAppointments.length === 0 && <tr><td colSpan={7} className="admin-empty-table"><CalendarDays size={20} /><strong>Nie znaleziono wizyt</strong><span>Spróbuj zmienić wyszukiwaną frazę lub filtr statusu.</span></td></tr>}
                    </tbody>
                  </table>
                </div>
                <div className="admin-table-foot"><span>Wyświetlono {filteredAppointments.length} z {data.appointments.length} wizyt</span><span>Zmiany natychmiast wpływają na dostępność terminów.</span></div>
              </div>
            </section>
          )}

          {activeTab === 'services' && (
            <section className="admin-tab-content">
              <div className="admin-tab-toolbar"><div><p className="admin-eyebrow">OFERTA PRACOWNI</p><p className="admin-helper-copy">Wybierz, gdzie ma być widoczna każda usługa. Ukryte pozycje pozostają zapisane na później.</p></div><button type="button" className="admin-primary-button" onClick={() => openServiceEditor()}><Plus size={16} /> Dodaj usługę</button></div>
              <div className="admin-services-list">
                {data.services.map((service) => (
                  <article className="admin-service-card" key={service.id}>
                    <div className="admin-service-card-top">
                      <div><span className={`admin-category-tag category-${service.category.toLowerCase()}`}>{serviceCategoryLabel(service.category)}</span><h3>{serviceNameLabel(service.name)}</h3><p>{service.description}</p></div>
                      <div className="admin-service-price"><strong>{currency(service.price)}</strong><span>{service.duration} min</span></div>
                    </div>
                    <div className="admin-service-card-bottom">
                      <div className="admin-service-switches">
                        <label className="admin-toggle"><input type="checkbox" checked={service.showOnHome} onChange={(event) => updateService(service.id, { showOnHome: event.target.checked })} /><span className="admin-toggle-track" /><span>Lista na stronie głównej</span></label>
                        <label className="admin-toggle"><input type="checkbox" checked={service.bookable} onChange={(event) => updateService(service.id, { bookable: event.target.checked })} /><span className="admin-toggle-track" /><span>Kalendarz rezerwacji</span></label>
                      </div>
                      <div className="admin-card-actions"><button type="button" className="admin-icon-button" onClick={() => openServiceEditor(service)} aria-label={`Edytuj ${serviceNameLabel(service.name)}`}><Pencil size={15} /> Edytuj</button><button type="button" className="admin-icon-button danger" onClick={() => deleteService(service.id)} aria-label={`Usuń ${serviceNameLabel(service.name)}`}><Trash2 size={15} /> Usuń</button></div>
                    </div>
                  </article>
                ))}
                {data.services.length === 0 && <div className="admin-empty-state"><Settings2 size={24} /><h3>Lista usług czeka na uzupełnienie.</h3><p>Dodaj naprawę, usługę pielęgnacyjną lub konsultację projektu na zamówienie.</p></div>}
              </div>
              {serviceEditorOpen && (
                <div className="admin-modal-backdrop" role="presentation" onMouseDown={() => setServiceEditorOpen(false)}>
                  <section className="admin-editor-modal admin-editor-modal-small" role="dialog" aria-modal="true" aria-labelledby="service-editor-title" onMouseDown={(event) => event.stopPropagation()}>
                    <div className="admin-modal-heading"><div><p className="admin-eyebrow">EDYTOR USŁUG</p><h2 id="service-editor-title">{editingServiceId ? 'Edytuj usługę' : 'Dodaj usługę'}</h2></div><button type="button" className="admin-icon-close" onClick={() => setServiceEditorOpen(false)} aria-label="Zamknij"><X size={18} /></button></div>
                    <form className="admin-editor-form" onSubmit={saveService}>
                      <div className="admin-form-grid">
                        <Field label="Nazwa usługi" className="admin-field-full"><input name="name" defaultValue={serviceDraft.name} placeholder="np. Ponowne nawlekanie pereł" required /></Field>
                        <Field label="Kategoria"><select name="category" defaultValue={serviceDraft.category}><option value="Repairs">Naprawy</option><option value="Bespoke">Projekty na zamówienie</option><option value="Care">Pielęgnacja</option></select></Field>
                        <Field label="Cena (zł)"><input name="price" type="number" min="0" step="1" defaultValue={serviceDraft.price} required /></Field>
                        <Field label="Czas trwania (minuty)"><input name="duration" type="number" min="5" step="5" defaultValue={serviceDraft.duration} required /></Field>
                        <Field label="Krótki opis" className="admin-field-full"><textarea name="description" rows={2} defaultValue={serviceDraft.description} placeholder="Na czym polega ta usługa?" /></Field>
                        <Field label="Informacja do cennika na stronie głównej" className="admin-field-full"><input name="note" defaultValue={serviceDraft.note} placeholder="Cena początkowa / dodatkowa informacja" /></Field>
                      </div>
                      <div className="admin-service-modal-toggles">
                        <label className="admin-toggle"><input type="checkbox" checked={serviceDraft.showOnHome} onChange={(event) => setServiceDraft((current) => ({ ...current, showOnHome: event.target.checked }))} /><span className="admin-toggle-track" /><span>Pokaż na liście usług na stronie głównej</span></label>
                        <label className="admin-toggle"><input type="checkbox" checked={serviceDraft.bookable} onChange={(event) => setServiceDraft((current) => ({ ...current, bookable: event.target.checked }))} /><span className="admin-toggle-track" /><span>Udostępnij w kalendarzu rezerwacji</span></label>
                      </div>
                      <div className="admin-modal-actions"><button type="button" className="admin-secondary-button" onClick={() => setServiceEditorOpen(false)}>Anuluj</button><button type="submit" className="admin-primary-button"><Save size={15} /> {editingServiceId ? 'Zapisz zmiany' : 'Dodaj usługę'}</button></div>
                    </form>
                  </section>
                </div>
              )}
            </section>
          )}

          {activeTab === 'pieces' && (
            <section className="admin-tab-content">
              <div className="admin-tab-toolbar"><div><p className="admin-eyebrow">AKTUALNA KOLEKCJA</p><p className="admin-helper-copy">Każdy opublikowany model pojawia się w kolekcji i oknie szczegółów na stronie.</p></div><button type="button" className="admin-primary-button" onClick={() => { setPieceDraft({ ...EMPTY_PIECE, number: String(data.pieces.length + 1).padStart(2, '0') }); setPieceFile(''); setPieceEditorOpen(true); }}><Plus size={16} /> Dodaj biżuterię</button></div>
              <div className="admin-piece-grid">
                {data.pieces.map((piece) => (
                  <article className="admin-piece-card" key={piece.id}>
                    <div className="admin-piece-image"><img src={piece.image} alt={piece.imageAlt} /><span>{piece.number}</span></div>
                    <div className="admin-piece-card-copy"><div><span className="admin-category-tag">{categoryLabel(piece.category)}</span><strong>{pieceNameLabel(piece.name)}</strong></div><strong className="admin-piece-price">{currency(piece.price)}</strong></div>
                    <p className="admin-piece-metal">{materialLabel(piece.material)}</p>
                    <button type="button" className="admin-card-delete" onClick={() => deletePiece(piece)}><Trash2 size={14} /> Usuń model</button>
                  </article>
                ))}
                {data.pieces.length === 0 && <div className="admin-empty-state"><Gem size={24} /><h3>W kolekcji nie ma jeszcze żadnych modeli.</h3><p>Dodaj wyróżniony model, aby ożywić stronę główną.</p></div>}
              </div>
              {pieceEditorOpen && (
                <div className="admin-modal-backdrop" role="presentation" onMouseDown={() => setPieceEditorOpen(false)}>
                  <section className="admin-editor-modal" role="dialog" aria-modal="true" aria-labelledby="piece-editor-title" onMouseDown={(event) => event.stopPropagation()}>
                    <div className="admin-modal-heading"><div><p className="admin-eyebrow">EDYTOR KOLEKCJI</p><h2 id="piece-editor-title">Dodaj model biżuterii</h2></div><button type="button" className="admin-icon-close" onClick={() => setPieceEditorOpen(false)} aria-label="Zamknij"><X size={18} /></button></div>
                    <form className="admin-editor-form" onSubmit={savePiece}>
                      <div className="admin-form-grid">
                        <Field label="Numer wyświetlany"><input name="number" defaultValue={pieceDraft.number} /></Field>
                        <Field label="Nazwa modelu"><input name="name" placeholder="np. Zawieszka Solstice" required /></Field>
                        <Field label="Cena (zł)"><input name="price" type="number" min="0" step="1" defaultValue="120" required /></Field>
                        <Field label="Kategoria"><select name="category" defaultValue="Rings"><option value="Earrings">Kolczyki</option><option value="Necklaces">Naszyjniki</option><option value="Rings">Pierścionki</option></select></Field>
                        <Field label="Adres URL zdjęcia" className="admin-field-full"><input name="imageUrl" placeholder="https://… (lub prześlij zdjęcie poniżej)" /></Field>
                        <Field label="Metal / materiał" className="admin-field-full"><input name="material" defaultValue={pieceDraft.material} placeholder="Lite żółte złoto próby 585 z recyklingu" /></Field>
                        <Field label="Opis" className="admin-field-full"><textarea name="details" rows={2} placeholder="Kilka słów o tym modelu…" /></Field>
                        <Field label="Wykończenie i uwagi"><textarea name="finish" rows={2} placeholder="Powierzchnia, waga, wymiary…" /></Field>
                        <Field label="Dopasowanie i rozmiar"><textarea name="sizing" rows={2} placeholder="Informacje o rozmiarze i personalizacji…" /></Field>
                      </div>
                      <div className="admin-upload-row"><label className="admin-upload-control"><ImagePlus size={18} /><span>{pieceFile || 'Prześlij plik zdjęcia'}</span><input type="file" accept="image/*" onChange={handlePieceFile} /></label><small>Zdjęcia są zmniejszane przed zapisaniem w przeglądarce. Możesz również podać adres URL.</small></div>
                      {pieceDraft.image && <div className="admin-upload-preview"><img src={pieceDraft.image} alt="Podgląd biżuterii" /><span>Zdjęcie gotowe</span></div>}
                      <div className="admin-modal-actions"><button type="button" className="admin-secondary-button" onClick={() => setPieceEditorOpen(false)}>Anuluj</button><button type="submit" className="admin-primary-button"><Plus size={15} /> Dodaj model</button></div>
                    </form>
                  </section>
                </div>
              )}
            </section>
          )}

          {activeTab === 'settings' && (
            <section className="admin-tab-content">
              <form className="admin-settings-form" onSubmit={saveStudioSettings}>
                <section className="admin-section-card admin-settings-card">
                  <div className="admin-section-card-heading"><div><p className="admin-eyebrow">PRACOWNIA W KAŻDYM DETALU</p><h2>Dane kontaktowe</h2><p className="admin-card-intro">Te dane są widoczne na stronie kontaktowej i w stopce.</p></div><span className="admin-settings-icon"><Gem size={20} /></span></div>
                  <div className="admin-form-grid">
                    <Field label="Nazwa pracowni"><input name="studioName" value={studioDraft.name} onChange={(event) => setStudioDraft((current) => ({ ...current, name: event.target.value }))} required /></Field>
                    <Field label="Telefon"><input name="phone" value={studioDraft.phone} onChange={(event) => setStudioDraft((current) => ({ ...current, phone: event.target.value }))} required /></Field>
                    <Field label="Link do WhatsApp"><input name="whatsappLink" value={studioDraft.whatsappLink} onChange={(event) => setStudioDraft((current) => ({ ...current, whatsappLink: event.target.value }))} placeholder="https://wa.me/…" /></Field>
                    <Field label="Adres e-mail"><input name="email" type="email" value={studioDraft.email} onChange={(event) => setStudioDraft((current) => ({ ...current, email: event.target.value }))} required /></Field>
                    <Field label="Adres pracowni" className="admin-field-full"><input name="address" value={studioDraft.address} onChange={(event) => setStudioDraft((current) => ({ ...current, address: event.target.value }))} required /></Field>
                  </div>
                </section>
                <section className="admin-section-card admin-settings-card">
                  <div className="admin-section-card-heading"><div><p className="admin-eyebrow">GODZINY OTWARCIA</p><h2>Godziny otwarcia</h2><p className="admin-card-intro">Ustaw godziny dla każdego dnia. W dni wolne wpisz „Zamknięte”.</p></div><Clock3 size={21} className="admin-settings-icon" /></div>
                  <div className="admin-hours-editor">
                    {studioDraft.hours.map((entry, index) => (
                      <div className="admin-hours-row" key={`${entry.day}-${index}`}><input name={`day-${index}`} aria-label={`Dzień ${index + 1}`} defaultValue={dayLabel(entry.day)} /><input name={`hours-${index}`} aria-label={`Godziny otwarcia: ${dayLabel(entry.day)}`} defaultValue={isClosedHours(entry.hours) ? 'Zamknięte' : entry.hours} /><span className={isClosedHours(entry.hours) ? 'is-closed' : ''}>{isClosedHours(entry.hours) ? 'Zamknięte' : 'Otwarte'}</span></div>
                    ))}
                  </div>
                </section>
                <section className="admin-section-card admin-settings-card">
                  <div className="admin-section-card-heading"><div><p className="admin-eyebrow">WIADOMOŚĆ NAD WEJŚCIEM</p><h2>Baner informacyjny</h2><p className="admin-card-intro">Opublikuj ważny komunikat u góry każdej publicznej podstrony.</p></div><Sparkles size={21} className="admin-settings-icon" /></div>
                  <div className="admin-announcement-editor">
                    <label className="admin-toggle admin-toggle-large"><input name="announcementEnabled" type="checkbox" checked={studioDraft.announcement.enabled} onChange={(event) => setStudioDraft((current) => ({ ...current, announcement: { ...current.announcement, enabled: event.target.checked } }))} /><span className="admin-toggle-track" /><span>Pokaż baner informacyjny na stronie</span></label>
                    <Field label="Treść komunikatu"><input name="announcementText" value={studioDraft.announcement.text} onChange={(event) => setStudioDraft((current) => ({ ...current, announcement: { ...current.announcement, text: event.target.value } }))} placeholder="Przyjmujemy zamówienia indywidualne na wiosnę" /></Field>
                    {studioDraft.announcement.enabled && studioDraft.announcement.text && <div className="admin-banner-preview"><Sparkles size={13} /><span>{studioDraft.announcement.text}</span></div>}
                  </div>
                </section>
                <div className="admin-settings-save"><span>Po zapisaniu zmiany są od razu widoczne na stronie w tej przeglądarce.</span><button type="submit" className="admin-primary-button"><Save size={16} /> Zapisz ustawienia pracowni</button></div>
              </form>
            </section>
          )}
          <footer className="admin-main-footer"><span>© {new Date().getFullYear()} LUNE & GOLD ATELIER</span><span>PANEL WŁAŚCICIELA · TRYB DEMO</span></footer>
        </main>
      </div>
      {toast && <div className="admin-toast" role="status"><CheckCircle2 size={16} /> {toast}</div>}
    </div>
  );
}

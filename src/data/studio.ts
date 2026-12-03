export type Category = 'Earrings' | 'Necklaces' | 'Rings';
export type ServiceCategory = 'Repairs' | 'Bespoke' | 'Care';
export type AppointmentStatus = 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';

export type Piece = {
  id: string;
  number: string;
  name: string;
  category: Category;
  price: number;
  image: string;
  imageAlt: string;
  material: string;
  details: string;
  finish: string;
  sizing: string;
};

/** One canonical service record can appear on the homepage, in booking, or both. */
export type Service = {
  id: string;
  name: string;
  category: ServiceCategory;
  price: number;
  duration: number;
  description: string;
  note: string;
  showOnHome: boolean;
  bookable: boolean;
};

export type Specialist = {
  id: string;
  name: string;
  role: string;
  portrait: string;
  bio: string;
  /** JavaScript weekday numbers: Sunday 0 ... Saturday 6. */
  availableDays: number[];
};

export type Booking = {
  id: string;
  serviceId: string;
  serviceName: string;
  specialistId: string;
  specialistName: string;
  date: string;
  time: string;
  duration: number;
  price: number;
  clientName: string;
  phone: string;
  email: string;
  notes: string;
  createdAt: string;
  status: AppointmentStatus;
};

export type Inquiry = {
  id: string;
  name: string;
  contact: string;
  message: string;
  createdAt: string;
};

export type StudioInfo = {
  name: string;
  address: string;
  phone: string;
  whatsappLink: string;
  email: string;
  hours: { day: string; hours: string }[];
  announcement: { enabled: boolean; text: string };
};

/** Canonical browser data store shared by the public site and /admin. */
export type StudioData = {
  pieces: Piece[];
  services: Service[];
  specialists: Specialist[];
  studioInfo: StudioInfo;
  appointments: Booking[];
  inquiries: Inquiry[];
};

const openDays = [2, 3, 4, 5, 6];

export const defaultStudioData: StudioData = {
  pieces: [
    {
      id: 'orbit-studs', number: '01', name: 'Kolczyki Orbit', category: 'Earrings', price: 120,
      image: 'https://caitlynminimalist.com/cdn/shop/files/stack2.jpg?v=1746813350&width=1600',
      imageAlt: 'Polerowane złote kolczyki koła na jasnych blokach z trawertynu', material: 'Lite żółte złoto próby 585 z recyklingu',
      details: 'Delikatnie rzeźbione kolczyki koła o przemyślanej wadze i wygodnym kształcie. Wykonywane w krótkich seriach w naszej pracowni.',
      finish: 'Mocno polerowane wykończenie i łagodnie zaokrąglony profil. Para waży około 2,1 g.',
      sizing: 'Średnica wewnętrzna 14 mm. Na życzenie wykonujemy również inne średnice i wykończenie szczotkowane.',
    },
    {
      id: 'trace-pendant', number: '02', name: 'Zawieszka Trace', category: 'Necklaces', price: 145,
      image: '/images/zawieszka-trace.webp',
      imageAlt: 'Minimalistyczna złota zawieszka na delikatnym łańcuszku, ułożona na jasnym trawertynie', material: 'Lite żółte złoto próby 585 z recyklingu',
      details: 'Subtelny punkt światła: delikatnie kwadratowa zawieszka na cienkim, regulowanym łańcuszku. Zaprojektowana tak, by układać się blisko obojczyków.',
      finish: 'Satynowo szczotkowany przód zawieszki z polerowanymi krawędziami. Długość łańcuszka: 40 cm + 5 cm przedłużki.',
      sizing: 'Długość łańcuszka możemy dopasować. Na życzenie wykonujemy również grawer.',
    },
    {
      id: 'segment-ring', number: '03', name: 'Pierścionek Segment', category: 'Rings', price: 95,
      image: 'https://infinitejewelery.com/cdn/shop/files/F4E71258-AF4F-488B-8708-42D6CA67EE72.jpg?v=1753778281&width=1200',
      imageAlt: 'Delikatne złote pierścionki ułożone na fakturowanym kamieniu w kremowym kolorze', material: 'Lite żółte złoto próby 585 z recyklingu',
      details: 'Delikatna, architektoniczna forma z subtelnym załamaniem powierzchni, które odbija światło przy każdym ruchu dłoni.',
      finish: 'Jedna krawędź polerowana, druga wykończona delikatną satyną. Szerokość obrączki około 1,7 mm.',
      sizing: 'Dostępna w rozmiarach 4–9. Wykonujemy również rozmiary połówkowe i na miarę.',
    },
    {
      id: 'ridge-band', number: '04', name: 'Obrączka Ridge', category: 'Rings', price: 110,
      image: 'https://finediam.com/cdn/shop/files/1_5153868c-b9db-4e83-8ed7-f964988331a5.png?v=1780472525',
      imageAlt: 'Minimalistyczna złota obrączka na ciepłej, piaskowej powierzchni', material: 'Lite żółte złoto próby 585 z recyklingu',
      details: 'Prosta obrączka z subtelnym żłobieniem pośrodku. Można nosić ją samodzielnie lub łączyć z ulubioną biżuterią.',
      finish: 'Delikatnie wypukłe krawędzie i satynowe środkowe żłobienie. Szerokość około 2 mm.',
      sizing: 'Dostępna w rozmiarach połówkowych. Dla najlepszego dopasowania polecamy przymiarkę w pracowni.',
    },
  ],
  services: [
    { id: 'ring-resizing', name: 'Zmiana rozmiaru pierścionka', category: 'Repairs', price: 65, duration: 30, description: 'Precyzyjne dopasowanie rozmiaru dla większego komfortu noszenia.', note: 'Większość rozmiarów, zależnie od projektu i rodzaju metalu', showOnHome: true, bookable: false },
    { id: 'chain-soldering', name: 'Lutowanie łańcuszka', category: 'Repairs', price: 45, duration: 30, description: 'Precyzyjna naprawa delikatnych łańcuszków i ulubionych splotów.', note: 'Delikatne łańcuszki i drobne ogniwa', showOnHome: true, bookable: false },
    { id: 'stone-check', name: 'Kontrola oprawy i kamieni', category: 'Repairs', price: 55, duration: 30, description: 'Kontrola oprawy kamieni i delikatne dokręcenie mocowań, gdy jest to potrzebne.', note: 'Kontrola oprawy i delikatne wzmocnienie mocowań', showOnHome: true, bookable: false },
    { id: 'ultrasonic-polish', name: 'Dogłębne czyszczenie ultradźwiękowe i pielęgnacja', category: 'Care', price: 40, duration: 30, description: 'Delikatne czyszczenie i odświeżenie wykończenia biżuterii noszonej na co dzień.', note: 'Dokładne czyszczenie i odświeżenie powierzchni', showOnHome: true, bookable: false },
    { id: 'bespoke-redesign', name: 'Konsultacja projektu na zamówienie lub przeróbki', category: 'Bespoke', price: 75, duration: 45, description: 'Pierwsza rozmowa o nowym projekcie lub nadaniu rodzinnej biżuterii nowej formy.', note: 'Koszt konsultacji odliczamy od zatwierdzonego projektu', showOnHome: true, bookable: false },
    { id: 'bespoke-sizing', name: 'Konsultacja projektu biżuterii i doboru rozmiaru pierścionka', category: 'Bespoke', price: 75, duration: 45, description: 'Porozmawiajmy o nowym projekcie, proporcjach lub idealnym rozmiarze pierścionka.', note: 'Indywidualna konsultacja projektu i dopasowania', showOnHome: false, bookable: true },
    { id: 'heirloom-redesign', name: 'Nowa odsłona rodzinnej biżuterii i wycena złota', category: 'Bespoke', price: 75, duration: 60, description: 'Uważna rozmowa o biżuterii, która ma swoją historię i zasługuje na kolejne życie.', note: 'Przemyślany początek nowej historii wyjątkowego przedmiotu', showOnHome: false, bookable: true },
    { id: 'repair-dropoff', name: 'Przyjęcie biżuterii do naprawy i wycena', category: 'Repairs', price: 0, duration: 20, description: 'Przynieś biżuterię do oceny i otrzymaj przejrzystą wycenę naprawy.', note: 'Wstępna ocena i wycena', showOnHome: false, bookable: true },
    { id: 'cleaning-care', name: 'Czyszczenie, polerowanie i kontrola zapięcia', category: 'Care', price: 40, duration: 30, description: 'Delikatne odświeżenie biżuterii, po którą sięgasz każdego dnia.', note: 'Czyszczenie i kontrola zapięcia', showOnHome: false, bookable: true },
    { id: 'styling', name: 'Dobór biżuterii do noszenia warstwowo i na prezent', category: 'Bespoke', price: 0, duration: 30, description: 'Znajdź harmonijne połączenia do swojej kolekcji lub wyjątkowy prezent.', note: 'Indywidualna konsultacja stylizacyjna', showOnHome: false, bookable: true },
  ],
  specialists: [
    {
      id: 'elise-martin', name: 'Élise Martin', role: 'Mistrz złotnictwa',
      portrait: 'https://www.juliemontreal.com/cdn/shop/files/ii.png?v=1778108574&width=900',
      bio: 'Élise ma osiemnaście lat doświadczenia przy złotniczym stole. Specjalizuje się w naprawach, oprawie kamieni i przeróbkach rodzinnej biżuterii.', availableDays: [...openDays],
    },
    {
      id: 'noah-bennett', name: 'Noah Bennett', role: 'Projektant biżuterii i złotnik',
      portrait: 'https://www.deorra.com/deorra_craftsmanship_workshop_1772844472004.png',
      bio: 'Noah łączy pracę przy desce kreślarskiej z rzemiosłem złotniczym, tworząc czyste formy i dopasowaną biżuterię na co dzień.', availableDays: [2, 3, 4, 5],
    },
  ],
  appointments: [
    {
      id: 'LGA-2026-001284', serviceId: 'repair-dropoff', serviceName: 'Przyjęcie biżuterii do naprawy i wycena', specialistId: 'elise-martin', specialistName: 'Élise Martin',
      date: '2026-12-02', time: '11:00', duration: 20, price: 0, clientName: 'Amelia Laurent', phone: '+33 6 12 34 56 70', email: 'amelia@example.com',
      notes: 'Zabytkowy złoty łańcuszek wymaga drobnej naprawy przez lutowanie.', createdAt: '2026-11-20T10:15:00.000Z', status: 'Pending',
    },
    {
      id: 'LGA-2026-001285', serviceId: 'bespoke-sizing', serviceName: 'Konsultacja projektu biżuterii i doboru rozmiaru pierścionka', specialistId: 'noah-bennett', specialistName: 'Noah Bennett',
      date: '2026-12-03', time: '14:30', duration: 45, price: 75, clientName: 'Margot Bell', phone: '+33 6 20 45 18 02', email: 'margot@example.com',
      notes: 'Zainteresowanie sygnetem wykonanym na miarę.', createdAt: '2026-11-22T13:40:00.000Z', status: 'Confirmed',
    },
    {
      id: 'LGA-2026-001286', serviceId: 'cleaning-care', serviceName: 'Czyszczenie, polerowanie i kontrola zapięcia', specialistId: 'elise-martin', specialistName: 'Élise Martin',
      date: '2026-12-05', time: '10:00', duration: 30, price: 40, clientName: 'Juliette Moreau', phone: '+33 6 42 17 09 31', email: 'juliette@example.com',
      notes: 'Prośba o sprawdzenie zapięcia delikatnej bransoletki o splocie pancerka.', createdAt: '2026-11-24T09:05:00.000Z', status: 'Confirmed',
    },
    {
      id: 'LGA-2026-001201', serviceId: 'heirloom-redesign', serviceName: 'Nowa odsłona rodzinnej biżuterii i wycena złota', specialistId: 'elise-martin', specialistName: 'Élise Martin',
      date: '2026-11-18', time: '16:00', duration: 60, price: 75, clientName: 'Claire Dubois', phone: '+33 6 11 22 33 44', email: 'claire@example.com',
      notes: 'Stara rodzinna zawieszka; do sprawdzenia oprawa kamienia.', createdAt: '2026-11-10T12:00:00.000Z', status: 'Completed',
    },
  ],
  inquiries: [],
  studioInfo: {
    name: 'LUNE & GOLD ATELIER', address: '18 Rue des Ateliers, Le Marais, 75003 Paryż, Francja · Adres demonstracyjny',
    phone: '+33 1 88 24 61 09', whatsappLink: 'https://wa.me/33188246109', email: 'studio@luneandgold.example',
    hours: [
      { day: 'Monday', hours: 'Closed' }, { day: 'Tuesday', hours: '10:00 – 18:00' },
      { day: 'Wednesday', hours: '10:00 – 18:00' }, { day: 'Thursday', hours: '10:00 – 18:00' },
      { day: 'Friday', hours: '10:00 – 18:00' }, { day: 'Saturday', hours: '10:00 – 18:00' },
      { day: 'Sunday', hours: 'Closed' },
    ],
    announcement: { enabled: false, text: 'Przyjmujemy zamówienia indywidualne na wiosnę' },
  },
};

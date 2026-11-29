# LUNE & GOLD ATELIER

Responsywna, redakcyjna strona współczesnej pracowni złotniczej i biżuterii, wraz z demonstracyjnym panelem właściciela. Projekt wykorzystuje Astro, React, Tailwind CSS v4 i ikony Lucide. Interfejs publiczny i panel administracyjny są dostępne w języku polskim.

## Uruchomienie lokalne

```bash
npm install
npm run dev
```

Otwórz adres lokalny wyświetlony przez Astro (zwykle `http://localhost:4321`). Kompilację produkcyjną utworzysz poleceniem `npm run build`, a następnie uruchomisz podgląd przez `npm run preview`.

## Podstrony

- `/` — strona główna, kolekcja biżuterii, okna szczegółów produktów, filtrowanie kategorii, historia rzemiosła i lista aktywnych usług złotniczych.
- `/book` — trzyetapowy formularz rezerwacji: wybór usługi, daty i godziny oraz potwierdzenie wizyty. Specjalista jest przypisywany automatycznie na podstawie grafiku i dostępności.
- `/contact` — dane pracowni, link WhatsApp, godziny otwarcia, formularz kontaktowy oraz mapa i wyznaczanie trasy na podstawie adresu.
- `/admin` — demonstracyjny panel właściciela z czterema sekcjami: wizyty, usługi i cennik, biżuteria oraz ustawienia pracowni.

## Logowanie do panelu właściciela

1. Otwórz adres `/admin`.
2. Wpisz hasło **`lune123`** albo użyj przycisku **„Zaloguj demo”**, aby wejść jednym kliknięciem.
3. Przejdź do jednej z czterech sekcji, aby zarządzać przykładową pracownią. Zmiany zapisują się w tym samym magazynie danych przeglądarki, z którego korzysta strona publiczna.
4. Otwórz **„Zobacz stronę na żywo”** w nowej karcie, aby sprawdzić aktualizacje kolekcji, cennika, danych kontaktowych, komunikatu i dostępności terminów.
5. Przycisk **„Zresetuj dane demo”** przywraca początkowe produkty, usługi, wewnętrzne dane grafiku, dane pracowni i przykładowe wizyty.

Logowanie jest celowo wyłącznie demonstracyjną blokadą po stronie przeglądarki. Dostęp jest zapamiętywany w `sessionStorage` dla bieżącej karty. Nie jest to zabezpieczenie produkcyjne, nie chroni danych na serwerze i przed użyciem prawdziwych kont właścicieli lub prywatnych danych klientów musi zostać zastąpione uwierzytelnianiem i autoryzacją po stronie serwera.

## Testowanie rezerwacji klienta

1. Otwórz `/book` i wybierz jedną z aktywnych usług dostępnych w kalendarzu.
2. Wybierz wolną datę i godzinę, a następnie podaj imię i nazwisko, numer telefonu oraz adres e-mail. Po wysłaniu formularza otrzymasz numer rezerwacji.
3. System automatycznie przypisze dostępną osobę zgodnie z wewnętrznym grafikiem. Nie musisz wybierać konkretnego specjalisty.
4. Przejdź do `/admin` i otwórz sekcję **„Wizyty”**. Nowa rezerwacja pojawi się na liście wraz ze statusem i danymi kontaktowymi.
5. Użyj przycisku **„Anuluj”** przy nadchodzącej wizycie. Wróć do `/book` i sprawdź, czy termin jest ponownie dostępny. Wizyta anulowana lub zrealizowana nie blokuje terminu.
6. Potwierdź przykładową wizytę oczekującą, oznacz spotkanie jako zrealizowane albo przetestuj wyszukiwanie i filtr statusów.

## Zarządzanie treścią demonstracyjną

### Wizyty

W sekcji **„Wizyty”** znajdują się przykładowe i nowe rezerwacje. Panel umożliwia potwierdzenie wizyty, oznaczenie jej jako zrealizowanej lub anulowanie. Anulowanie natychmiast zwalnia termin w kalendarzu na stronie publicznej.

### Usługi i cennik

Każda usługa jest jednym rekordem w głównej kolekcji `services`. Przełączniki **„Lista na stronie głównej”** i **„Kalendarz rezerwacji”** niezależnie określają, gdzie usługa będzie widoczna. Możesz edytować nazwę, kategorię, cenę, czas trwania, opis i notatkę, a także dodawać lub usuwać usługi.

### Biżuteria

Dodaj model, podając numer, nazwę, cenę w złotych (PLN), kategorię, informacje o metalu i opis. Zdjęcie można wskazać przez adres URL lub przesłać jako plik. Pliki graficzne są zmniejszane w przeglądarce i zapisywane jako dane URL w `localStorage`. Usunięcie modelu usuwa go z publicznej kolekcji i okna szczegółów.

### Automatyczny przydział wizyt

Panel nie udostępnia osobnej zakładki do zarządzania specjalistami. Podczas rezerwacji system sam wybiera dostępnego specjalistę na podstawie wewnętrznego grafiku i zajętych terminów. Klient nie musi wybierać konkretnej osoby, a właściciel zarządza rezerwacjami z poziomu sekcji **„Wizyty”**.

### Ustawienia pracowni

Zaktualizuj nazwę pracowni, telefon, adres WhatsApp, e-mail, adres i siedem wierszy godzin otwarcia. Publiczna podstrona kontaktowa, mapa i link dojazdu, informacja o godzinach na stronie rezerwacji, nagłówek, stopka i linki kontaktowe korzystają ze wspólnego magazynu danych. Opcjonalny komunikat pojawia się u góry publicznych podstron, gdy jest włączony.

## Waluta i zdjęcia

Ceny w całym serwisie, formularzu rezerwacji i panelu właściciela są wyświetlane w złotych polskich (`zł`). Wartości liczbowe w danych demonstracyjnych pozostawiono bez przeliczenia; zmieniono format prezentacji waluty. Zdjęcie Zawieszki Trace jest przechowywane lokalnie w `public/images/zawieszka-trace.webp`, więc karta produktu i kafelek kategorii Naszyjniki nie zależą od zewnętrznego hostingu.

## Wspólny model danych przeglądarki

Jeden kanoniczny typ `StudioData` jest zdefiniowany w `src/data/studio.ts`:

- `pieces` — modele kolekcji i portfolio.
- `services` — wspólna lista usług złotniczych z kategorią, ceną, czasem trwania i przełącznikami `showOnHome` oraz `bookable`.
- `specialists` — wewnętrzne dane wykorzystywane przez automatyczny przydział wizyt; nie są edytowane w panelu właściciela. `availableDays` używa numerów dni JavaScript (niedziela `0`, sobota `6`).
- `studioInfo` — nazwa marki, dane kontaktowe, godziny otwarcia i ustawienia komunikatu.
- `appointments` — rezerwacje klientów i ich status: `Pending`, `Confirmed`, `Completed` lub `Cancelled`.
- `inquiries` — wiadomości z formularza kontaktowego.

`src/lib/storage.ts` jest wspólną warstwą zapisu używaną przez stronę publiczną i `/admin`:

- `readStudioData()`
- `writeStudioData(data)`
- `updateStudioData(updater)`
- `addBooking(booking)` / `updateBooking(id, changes)`
- `addInquiry(inquiry)`
- `subscribeToStudioData(callback)`
- `resetStudioData()`

Klucz localStorage to `lune-gold-atelier:studio-data:v1`. Magazyn emituje zdarzenie niestandardowe w tej samej karcie i nasłuchuje zdarzenia przeglądarkowego `storage`, dzięki czemu zmiany synchronizują się również między kartami. Adapter migracyjny odczytuje poprzednie pola demonstracyjne `craftServices`, `appointmentServices`, `bookings` i `studio`, a następnie konwertuje je do modelu kanonicznego.

## Struktura projektu

```text
src/
  components/       Komponenty React i współdzielone komponenty Astro
    AdminDashboard.tsx
    BookingWidget.tsx
    CollectionExperience.tsx
    StudioContactInfo.tsx
    StudioMap.tsx
  data/studio.ts    Główny model TypeScript i dane demonstracyjne
  layouts/          Układy stron publicznych i panelu właściciela
  lib/storage.ts    Zapis w przeglądarce, migracja i subskrypcje
  lib/pl.ts         Polskie etykiety, tłumaczenia i formatowanie
  pages/            Strony /, /book, /contact i /admin
  styles/           Paleta redakcyjna, style komponentów i panelu
public/             Ikona strony i zasoby statyczne
```

## Dane demonstracyjne i uwagi przed wdrożeniem

- LUNE & GOLD ATELIER jest fikcyjną marką demonstracyjną. Adres, dane kontaktowe i przykładowe osoby nie powinny być traktowane jako prawdziwe dane firmy.
- Rezerwacje, zapytania, ustawienia, przesłane zdjęcia i zmiany w katalogu są przechowywane lokalnie w przeglądarce. Nie są synchronizowane między różnymi urządzeniami ani użytkownikami.
- Przed wdrożeniem produkcyjnym należy dodać backend, trwałą bazę danych, uwierzytelnianie i autoryzację, walidację po stronie serwera, ochronę przed nadużyciami oraz rzeczywistą obsługę potwierdzeń e-mail.
- Ceny w katalogu, cenniku usług, formularzu rezerwacji i panelu właściciela są wyświetlane w złotych polskich. Liczbowe kwoty demo zachowują poprzednie wartości — zmieniono oznaczenie waluty, bez przeliczania kursowego.

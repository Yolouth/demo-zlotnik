# LUNE & GOLD ATELIER — Shared data model

All public React islands and the `/admin` owner workspace read/write the same `StudioData` model in `src/data/studio.ts`, persisted by `src/lib/storage.ts`.

| Collection | Purpose | Important fields |
|---|---|---|
| `pieces` | Jewelry portfolio | `number`, `name`, `category`, `price`, `image`, `material`, `finish`, `sizing` |
| `services` | Unified service catalogue | `category`, `price`, `duration`, `showOnHome`, `bookable`, `description`, `note` |
| `specialists` | Internal records used for automatic appointment assignment (not exposed as an admin tab) | `role`, `portrait`, `bio`, `availableDays` |
| `studioInfo` | Studio identity and contact | `name`, `phone`, `whatsappLink`, `email`, `address`, `hours`, `announcement` |
| `appointments` | Customer bookings | `id`, `serviceId`, `specialistId`, `date`, `time`, client contact, notes, `status` |
| `inquiries` | Contact form messages | `name`, `contact`, `message`, `createdAt` |

Appointment statuses are `Pending`, `Confirmed`, `Completed` and `Cancelled`. The public booking calendar treats Pending and Confirmed appointments as occupied; Completed and Cancelled records do not block a slot. Specialists' `availableDays` use JavaScript weekday numbers: Sunday `0`, Monday `1`, through Saturday `6`.

The localStorage key is `lune-gold-atelier:studio-data:v1`. `subscribeToStudioData()` listens for both same-tab updates and cross-tab `storage` events. Legacy data written by the earlier prototype is migrated from `craftServices`, `appointmentServices`, `bookings` and `studio` to the canonical collections.


## Waluta wyświetlania

Wartości `price` w danych pozostają liczbami. Interfejs prezentuje je jako ceny w złotych polskich (`zł`) przez wspólną funkcję `formatPrice()` z `src/lib/storage.ts`; wartości demonstracyjne nie są przeliczane z wcześniejszej waluty.

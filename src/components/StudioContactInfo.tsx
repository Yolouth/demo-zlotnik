import { useEffect, useState } from 'react';
import { defaultStudioData } from '@/data/studio';
import { readStudioData, subscribeToStudioData } from '@/lib/storage';
import { dayLabel, isClosedHours } from '@/lib/pl';

type StudioInfo = typeof defaultStudioData.studioInfo;

export default function StudioContactInfo() {
  const [studio, setStudio] = useState<StudioInfo>(defaultStudioData.studioInfo);

  useEffect(() => {
    setStudio(readStudioData().studioInfo);
    return subscribeToStudioData((data) => setStudio(data.studioInfo));
  }, []);

  const phoneDigits = studio.phone.replace(/\D/g, '');
  return (
    <>
      <div className="contact-detail-block">
        <p className="eyebrow">SKONTAKTUJ SIĘ Z NAMI</p>
        <div className="contact-detail-item"><span>TELEFON</span><a href={`tel:${studio.phone.replace(/\s/g, '')}`}>{studio.phone}</a></div>
        <div className="contact-detail-item"><span>WHATSAPP</span><a href={studio.whatsappLink || `https://wa.me/${phoneDigits}`} target="_blank" rel="noreferrer">Napisz do nas ↗</a></div>
        <div className="contact-detail-item"><span>E-MAIL</span><a href={`mailto:${studio.email}`}>{studio.email}</a></div>
        <div className="contact-detail-item"><span>ADRES</span><p>{studio.address}</p></div>
      </div>
      <div className="contact-hours-block">
        <p className="eyebrow">GODZINY OTWARCIA</p>
        <div className="hours-table">
          {studio.hours.map((entry) => (
            <div className={isClosedHours(entry.hours) ? 'closed' : ''} key={entry.day}><span>{dayLabel(entry.day)}</span><strong>{isClosedHours(entry.hours) ? 'Zamknięte' : entry.hours}</strong></div>
          ))}
        </div>
        <p className="hours-footnote">Na konsultacje i naprawy polecamy wcześniejsze umówienie wizyty.</p>
      </div>
    </>
  );
}

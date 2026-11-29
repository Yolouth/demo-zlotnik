import { useEffect, useState } from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { defaultStudioData } from '@/data/studio';
import { readStudioData, subscribeToStudioData } from '@/lib/storage';

type StudioInfo = typeof defaultStudioData.studioInfo;

export default function StudioMap() {
  const [studio, setStudio] = useState<StudioInfo>(defaultStudioData.studioInfo);
  useEffect(() => {
    setStudio(readStudioData().studioInfo);
    return subscribeToStudioData((data) => setStudio(data.studioInfo));
  }, []);
  const address = studio.address;
  const query = encodeURIComponent(address);
  const mapUrl = `https://maps.google.com/maps?q=${query}&output=embed`;
  const directionsUrl = `https://maps.google.com/?q=${query}`;
  return (
    <>
      <div className="map-topline"><span>PRACOWNIA W SERCU MIASTA</span><span>LOKALIZACJA PRACOWNI</span></div>
      <div className="map-frame-wrap">
        <iframe title={`Mapa pokazująca lokalizację ${studio.name}: ${address}`} src={mapUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        <div className="map-pin-card">
          <span className="map-pin-dot"><MapPin size={16} strokeWidth={1.5} /></span>
          <div><strong>{studio.name}</strong><span>{address}</span></div>
          <a href={directionsUrl} target="_blank" rel="noreferrer" aria-label="Wyznacz trasę"><ArrowUpRight size={17} /></a>
        </div>
      </div>
      <div className="map-directions">
        <div><p className="eyebrow">ZAPRASZAMY DO PRACOWNI</p><p>Przyjmujemy po wcześniejszym umówieniu na konsultacje, naprawy i spokojne poznanie naszej kolekcji.</p></div>
        <a className="button button-dark" href={directionsUrl} target="_blank" rel="noreferrer">Wyznacz trasę <span>↗</span></a>
      </div>
      <div className="contact-side-note"><span>PRZYJDŹ Z POMYSŁEM.</span><span>WYJDŹ Z PLANEM.</span></div>
    </>
  );
}

import { useEffect, useState } from 'react';
import { defaultStudioData, type Service } from '@/data/studio';
import { formatPrice, readStudioData, subscribeToStudioData } from '@/lib/storage';
import { serviceNameLabel } from '@/lib/pl';

export default function CraftServicesList() {
  const [services, setServices] = useState<Service[]>(defaultStudioData.services.filter((service) => service.showOnHome));

  useEffect(() => {
    setServices(readStudioData().services.filter((service) => service.showOnHome));
    return subscribeToStudioData((data) => setServices(data.services.filter((service) => service.showOnHome)));
  }, []);

  return (
    <>
      <div className="service-list-heading"><span>USŁUGI ZŁOTNICZE I NAPRAWY</span><span>OD</span></div>
      <div className="service-list">
        {services.map((service, index) => (
          <div className="service-line" key={service.id}>
            <span className="service-line-number">{String(index + 1).padStart(2, '0')}</span>
            <div><h3>{serviceNameLabel(service.name)}</h3><p>{service.note || service.description}</p></div>
            <strong>{formatPrice(service.price)}</strong>
          </div>
        ))}
        {services.length === 0 && <p className="empty-service-note">Aktualizujemy listę usług. Skontaktuj się z pracownią, aby uzyskać szczegóły.</p>}
      </div>
    </>
  );
}

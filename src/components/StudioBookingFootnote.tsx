import { useEffect, useState } from 'react';
import { defaultStudioData } from '@/data/studio';
import { readStudioData, subscribeToStudioData } from '@/lib/storage';

export default function StudioBookingFootnote() {
  const [email, setEmail] = useState(defaultStudioData.studioInfo.email);
  useEffect(() => {
    setEmail(readStudioData().studioInfo.email);
    return subscribeToStudioData((data) => setEmail(data.studioInfo.email));
  }, []);
  return <div className="booking-page-footnote"><span>POTRZEBUJESZ POMOCY?</span><p>W sprawach, których nie obejmuje formularz, napisz do nas na adres <a href={`mailto:${email}`}>{email}</a> — wspólnie znajdziemy dogodny termin.</p></div>;
}

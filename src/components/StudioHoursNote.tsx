import { useEffect, useState } from 'react';
import { defaultStudioData } from '@/data/studio';
import { readStudioData, subscribeToStudioData } from '@/lib/storage';
import { dayLabel, isClosedHours } from '@/lib/pl';

type StudioInfo = typeof defaultStudioData.studioInfo;

export default function StudioHoursNote() {
  const [studio, setStudio] = useState<StudioInfo>(defaultStudioData.studioInfo);
  useEffect(() => {
    setStudio(readStudioData().studioInfo);
    return subscribeToStudioData((data) => setStudio(data.studioInfo));
  }, []);

  const openDays = studio.hours.filter((entry) => !isClosedHours(entry.hours));
  const dayLabels = openDays.map((entry) => dayLabel(entry.day).slice(0, 3).toLocaleUpperCase('pl-PL'));
  const firstTime = openDays[0]?.hours ?? 'Po umówieniu';
  const range = dayLabels.length > 1 ? `${dayLabels[0]} – ${dayLabels[dayLabels.length - 1]}` : dayLabels[0] ?? 'PO UMÓWIENIU';
  return (
    <div className="hours-note">
      <span className="hours-note-icon">✳</span>
      <span className="hours-note-label">GODZINY PRACY</span>
      <strong>{range}<br />{firstTime}</strong>
      <span className="hours-note-small">Wizyty po umówieniu, w sercu dzielnicy Le Marais.</span>
    </div>
  );
}

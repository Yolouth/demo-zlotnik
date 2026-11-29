import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { defaultStudioData } from '@/data/studio';
import { readStudioData, subscribeToStudioData } from '@/lib/storage';

export default function StudioAnnouncement() {
  const [announcement, setAnnouncement] = useState(defaultStudioData.studioInfo.announcement);
  useEffect(() => {
    setAnnouncement(readStudioData().studioInfo.announcement);
    return subscribeToStudioData((data) => setAnnouncement(data.studioInfo.announcement));
  }, []);

  if (!announcement.enabled || !announcement.text.trim()) return null;
  return <div className="studio-announcement"><Sparkles size={13} strokeWidth={1.5} /><span>{announcement.text}</span></div>;
}

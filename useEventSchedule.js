import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

/**
 * Loads the schedule for any named event from the VEvent entity.
 * Returns { schedule, eventId, loading, saveSchedule }
 */
export function useEventSchedule(eventName) {
  const [schedule, setSchedule] = useState({});
  const [eventId, setEventId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!eventName) { setLoading(false); return; }
    base44.entities.VEvent.filter({ name: eventName }).then(events => {
      if (events.length > 0 && events[0].schedule) {
        setSchedule(events[0].schedule);
        setEventId(events[0].id);
      } else if (events.length > 0) {
        setEventId(events[0].id);
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [eventName]);

  const saveSchedule = async (newSchedule) => {
    setSchedule(newSchedule);
    if (eventId) {
      await base44.entities.VEvent.update(eventId, { schedule: newSchedule });
    } else {
      const created = await base44.entities.VEvent.create({
        name: eventName,
        status: 'active',
        schedule: newSchedule,
      });
      setEventId(created.id);
    }
  };

  return { schedule, eventId, loading, saveSchedule };
}
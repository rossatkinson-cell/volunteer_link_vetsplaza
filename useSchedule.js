import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

const EVENT_NAME = 'Memorial Day Weekend 2026';

export const DEFAULT_SCHEDULE = {
  "Thursday, May 21": {
    "Storage Pick-up": { times: ["8:00 AM"], limit: 4 },
    "Info Booth Setup": { times: ["8:00 AM - 10:00 AM"], limit: 4 },
    "Information Booth": { times: ["10:00 AM - 12:00 PM", "12:00 PM - 2:00 PM", "2:00 PM - 4:00 PM", "4:00 PM - 6:00 PM"], limit: 2 }
  },
  "Friday, May 22": {
    "Information Booth": { times: ["8:00 AM - 10:00 AM", "10:00 AM - 12:00 PM", "12:00 PM - 2:00 PM", "2:00 PM - 4:00 PM", "4:00 PM - 6:00 PM"], limit: 2 }
  },
  "Saturday, May 23": {
    "Information Booth": { times: ["8:00 AM - 10:00 AM", "10:00 AM - 12:00 PM", "12:00 PM - 2:00 PM", "2:00 PM - 4:00 PM", "4:00 PM - 6:00 PM"], limit: 2 }
  },
  "Sunday, May 24": {
    "Information Booth": { times: ["8:00 AM - 10:00 AM", "10:00 AM - 12:00 PM", "12:00 PM - 2:00 PM", "2:00 PM - 4:00 PM", "4:00 PM - 6:00 PM"], limit: 2 },
    "Plaza Monitor Support": { times: ["8:00 AM - 9:00 AM", "9:00 AM - 10:00 AM", "10:00 AM - 11:00 AM", "11:00 AM - 12:00 PM", "12:00 PM - 1:00 PM", "1:00 PM - 2:00 PM", "2:00 PM - 3:00 PM", "3:00 PM - 4:00 PM", "4:00 PM - 5:00 PM", "5:00 PM - 6:00 PM"], limit: 1 }
  },
  "Monday, May 25": {
    "Information Booth": { times: ["8:00 AM - 10:00 AM", "10:00 AM - 12:00 PM", "12:00 PM - 2:00 PM"], limit: 2 },
    "Teardown & Return": { times: ["2:00 PM"], limit: 4 }
  }
};

/**
 * Loads the schedule from the VEvent entity.
 * Falls back to DEFAULT_SCHEDULE if no event record exists yet.
 * Returns { schedule, eventId, loading, saveSchedule }
 */
export function useSchedule() {
  const [schedule, setSchedule] = useState(DEFAULT_SCHEDULE);
  const [eventId, setEventId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.VEvent.filter({ name: EVENT_NAME }).then(events => {
      if (events.length > 0 && events[0].schedule) {
        setSchedule(events[0].schedule);
        setEventId(events[0].id);
      } else if (events.length > 0) {
        setEventId(events[0].id);
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const saveSchedule = async (newSchedule) => {
    setSchedule(newSchedule);
    if (eventId) {
      await base44.entities.VEvent.update(eventId, { schedule: newSchedule });
    } else {
      const created = await base44.entities.VEvent.create({
        name: EVENT_NAME,
        status: 'active',
        schedule: newSchedule,
      });
      setEventId(created.id);
    }
  };

  return { schedule, eventId, loading, saveSchedule };
}
import React from 'react';
import { useSchedule } from '@/hooks/useSchedule';

const roleColors = {
  "Storage Pick-up": "bg-amber-100 text-amber-800",
  "Info Booth Setup": "bg-emerald-100 text-emerald-800",
  "Information Booth": "bg-blue-100 text-blue-800",
  "Plaza Monitor Support": "bg-purple-100 text-purple-800",
  "Teardown & Return": "bg-rose-100 text-rose-800"
};

export default function AvailabilityPanel({ bookings }) {
  const { schedule } = useSchedule();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-1">
        <span className="inline-block w-3 h-3 rounded-full bg-emerald-400"></span>
        <span className="text-xs text-slate-500">Open</span>
        <span className="inline-block w-3 h-3 rounded-full bg-slate-300 ml-2"></span>
        <span className="text-xs text-slate-500">Full</span>
      </div>
      {Object.entries(schedule).map(([day, roles]) => (
        <div key={day} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="bg-blue-950 text-white px-4 py-2 text-sm font-bold">{day}</div>
          <div className="divide-y divide-slate-100">
            {Object.entries(roles).map(([role, { times, limit }]) => (
              <div key={role} className="px-4 py-3">
                <div className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full mb-2 ${roleColors[role] || 'bg-slate-100 text-slate-700'}`}>
                  {role}
                </div>
                <div className="space-y-1">
                  {times.map(time => {
                    const key = `${day}|${role}|${time}`;
                    const booked = bookings[key] || 0;
                    const open = limit - booked;
                    const isFull = open <= 0;
                    return (
                      <div key={time} className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">{time}</span>
                        <span className={`font-semibold px-2 py-0.5 rounded-full ${isFull ? 'bg-slate-100 text-slate-400' : 'bg-emerald-100 text-emerald-700'}`}>
                          {isFull ? 'Full' : `${open} open`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { CalendarDays, ChevronRight, Clock, Home, Users } from 'lucide-react';
import SponsorsSection from '@/components/SponsorsSection';

const EVENT_PAGE_MAP = {
  "Memorial Day Weekend 2026": "VolunteerForm",
  "Veterans Plaza Heroes Family Picnic 2026": "VolunteerFormPicknic",
};

const ROLE_ICONS = {
  "Storage Pick-up": "🚛",
  "Info Booth Setup": "🏕️",
  "Information Booth": "👋",
  "Plaza Monitor Support": "🖥️",
  "Teardown & Return": "📦",
};

const ROLE_DESCRIPTIONS = {
  "Storage Pick-up": "Help load equipment at Manhattan Storage and transport it to the Veterans Plaza. Pickup truck helpful!",
  "Info Booth Setup": "Help set up the event tent, tables, and chairs at the Veterans Plaza.",
  "Information Booth": "Greet visitors, answer questions, and hand out materials at the booth.",
  "Plaza Monitor Support": "Help visitors use the digital screens that display veterans' names and honorees.",
  "Teardown & Return": "Help take down the booth and return equipment to Manhattan Storage at the end of the event.",
};

const EVENT_ICONS = {
  "Memorial Day Weekend 2026": "🇺🇸",
  "Veterans Plaza Heroes Family Picnic 2026": "🍔",
};

export default function UpcomingEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.VEvent.filter({ status: 'active' }).then(activeEvents => {
      // Also show drafts for completeness, but mark them
      base44.entities.VEvent.list().then(allEvents => {
        setEvents(allEvents.filter(e => e.status !== 'archived'));
        setLoading(false);
      });
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white">
        <div className="max-w-4xl mx-auto px-4 py-14 text-center">
          <div className="flex items-center justify-center mb-4">
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699a645257284733dfa8992c/d32011a4d_VPNC_Logo_F.png"
              alt="Veterans Plaza of Northern Colorado"
              className="w-24 h-24 drop-shadow-lg"
            />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Upcoming Events</h1>
          <p className="text-blue-300 text-sm mt-2">Veterans Plaza of Northern Colorado</p>
          <p className="text-blue-200 text-base mt-3 max-w-xl mx-auto">
            Choose an event below to learn about volunteer opportunities, roles, and sign up for shifts.
          </p>
          <div className="flex justify-center mt-5">
            <Link to={createPageUrl('Home')} className="flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
              <Home className="w-4 h-4" /> Back to Home
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
        {loading ? (
          <div className="text-center py-20 text-slate-400 text-lg">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="text-center py-20 text-slate-400 text-lg">No upcoming events at this time. Check back soon!</div>
        ) : (
          events.map(event => {
            const isActive = event.status === 'active';
            const signupPage = EVENT_PAGE_MAP[event.name];
            const roles = event.schedule ? Object.values(event.schedule).flatMap(day => Object.keys(day)) : [];
            const uniqueRoles = [...new Set(roles)];
            const days = event.schedule ? Object.keys(event.schedule) : [];
            const icon = EVENT_ICONS[event.name] || '📅';

            return (
              <div key={event.id} className={`bg-white rounded-2xl border-2 shadow-lg overflow-hidden transition-all ${isActive ? 'border-blue-300 hover:shadow-xl' : 'border-slate-200 opacity-70'}`}>
                {/* Event Header */}
                <div className={`px-6 py-6 text-white ${isActive ? 'bg-gradient-to-r from-blue-950 to-blue-800' : 'bg-gradient-to-r from-slate-500 to-slate-600'}`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="text-5xl">{icon}</span>
                      <div>
                        <h2 className="text-2xl font-bold">{event.name}</h2>
                        {(event.start_date || event.end_date) && (
                          <p className="text-blue-200 text-sm mt-1 flex items-center gap-1">
                            <CalendarDays className="w-4 h-4" />
                            {event.start_date}{event.end_date && event.end_date !== event.start_date ? ` – ${event.end_date}` : ''}
                          </p>
                        )}
                        {event.event_time && (
                          <p className="text-blue-200 text-sm mt-0.5 flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {event.event_time}
                          </p>
                        )}
                        {!isActive && (
                          <span className="mt-2 inline-block bg-white/20 text-xs font-semibold px-2 py-1 rounded-full">Coming Soon</span>
                        )}
                      </div>
                    </div>
                    {isActive && signupPage && (
                      <Link
                        to={createPageUrl(signupPage)}
                        className="shrink-0 flex items-center gap-2 bg-white text-blue-900 hover:bg-blue-50 font-bold px-5 py-3 rounded-xl transition-colors text-sm whitespace-nowrap shadow"
                      >
                        ✋ Sign Up <ChevronRight className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                </div>

                {/* Event Body */}
                <div className="p-6 space-y-6">
                  {/* Description */}
                  {event.description && (
                    <p className="text-slate-600 text-base leading-relaxed">{event.description}</p>
                  )}

                  {/* Schedule Overview */}
                  {days.length > 0 && (
                    <div>
                      <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-700" /> Event Days
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {days.map(day => (
                          <span key={day} className="bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold px-3 py-1.5 rounded-full">
                            {day}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Volunteer Roles */}
                  {uniqueRoles.length > 0 && (
                    <div>
                      <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-700" /> Volunteer Roles
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {uniqueRoles.map(role => {
                          const rd = event.role_descriptions?.[role];
                          const icon = rd?.icon || ROLE_ICONS[role] || '🙋';
                          const desc = rd?.short || rd?.detail || ROLE_DESCRIPTIONS[role] || 'Help support this event as a volunteer.';
                          return (
                          <div key={role} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex gap-3">
                            <span className="text-2xl shrink-0">{icon}</span>
                            <div>
                              <p className="font-semibold text-slate-800 text-sm">{role}</p>
                              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{desc}</p>
                            </div>
                          </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* CTA */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-slate-100">
                    {isActive && signupPage ? (
                      <>
                        <Link
                          to={createPageUrl(signupPage)}
                          className="flex-1 flex items-center justify-center gap-2 bg-blue-900 hover:bg-blue-800 text-white font-bold py-3 rounded-xl transition-colors text-sm"
                        >
                          ✋ Sign Up to Volunteer <ChevronRight className="w-4 h-4" />
                        </Link>
                        <Link
                          to={createPageUrl('Dashboard')}
                          className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 px-5 rounded-xl transition-colors text-sm"
                        >
                          📋 View Schedule
                        </Link>
                      </>
                    ) : (
                      <button disabled className="flex-1 bg-slate-200 text-slate-400 font-bold py-3 rounded-xl text-sm cursor-not-allowed">
                        Sign-Up Coming Soon
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}

        <SponsorsSection />
      </div>

      <footer className="border-t border-slate-200 bg-slate-50 mt-12">
        <div className="max-w-4xl mx-auto px-4 py-8 text-center text-xs text-slate-500">
          Veterans Plaza Volunteer Program © 2026
        </div>
      </footer>
    </div>
  );
}
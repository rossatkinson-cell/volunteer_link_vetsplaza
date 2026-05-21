import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Users, Clock, ChevronRight, Home, LogOut, CalendarDays, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import UserAccounts from '@/components/admin/UserAccounts';

const ADMIN_USER = 'VeteransPlaza';
const ADMIN_PASS = 'HonorVets';

function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username.toLowerCase() === ADMIN_USER.toLowerCase() && password === ADMIN_PASS) {
      onLogin();
    } else {
      setError('Incorrect username or password.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex flex-col">
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white py-10">
        <div className="flex items-center justify-center gap-3">
          <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699a645257284733dfa8992c/d32011a4d_VPNC_Logo_F.png" alt="VPNC Logo" className="w-12 h-12 drop-shadow-md" />
          <div>
            <h1 className="text-3xl font-bold">Veterans Plaza</h1>
            <p className="text-blue-300 text-xs">of Northern Colorado</p>
          </div>
        </div>
        <p className="text-center text-blue-200 mt-2">Admin Dashboard — Staff Only</p>
        <div className="flex justify-center mt-4">
          <Link to={createPageUrl('Home')} className="flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            <Home className="w-4 h-4" /> Home
          </Link>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-10 w-full max-w-sm">
          <div className="flex items-center gap-2 mb-6">
            <Users className="w-6 h-6 text-blue-900" />
            <h2 className="text-xl font-bold text-slate-800">Admin Sign In</h2>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Username</label>
              <input type="text" value={username} onChange={e => setUsername(e.target.value)}
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500" autoComplete="username" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500" autoComplete="current-password" />
            </div>
            {error && <p className="text-red-600 text-sm font-medium">{error}</p>}
            <button type="submit" className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold py-3 rounded-xl transition-colors text-base mt-2">Sign In</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function AdminHome() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('adminAuth') === 'true');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    localStorage.setItem('adminAuth', 'true');
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    setIsLoggedIn(false);
  };

  useEffect(() => {
    if (!isLoggedIn) return;
    
    setLoading(true);
    base44.entities.VolunteerShift.list().then(async (allShifts) => {
      // Group by event
      const eventData = {};
      allShifts.forEach(shift => {
        const eventName = shift.event || 'Unknown Event';
        if (!eventData[eventName]) {
          eventData[eventName] = {
            name: eventName,
            shifts: [],
            volunteers: new Set(),
          };
        }
        eventData[eventName].shifts.push(shift);
        eventData[eventName].volunteers.add(shift.volunteer_id);
      });

      // Fetch VEvent statuses from the database
      const vevents = await base44.entities.VEvent.list();

      // Define all events (both active and pending)
      const allEventNames = [
        { name: 'Memorial Day Weekend 2026', dashboardPage: 'AdminDashboard' },
        { name: 'Veterans Plaza Heroes Family Picnic 2026', dashboardPage: 'AdminDashboardPicknic' },
      ];

      // Convert to array and calculate stats
      const eventList = allEventNames.map(({ name, dashboardPage }) => {
        const dbEvent = vevents.find(e => e.name === name);
        const eventShifts = eventData[name];
        const totalHours = eventShifts ? eventShifts.shifts.reduce((sum, s) => sum + (s.hours || 0), 0) : 0;
        return {
          name,
          dashboardPage,
          active: dbEvent ? dbEvent.status === 'active' : false,
          volunteers: eventShifts ? eventShifts.volunteers.size : 0,
          shifts: eventShifts ? eventShifts.shifts.length : 0,
          totalHours: Math.round(totalHours * 10) / 10,
        };
      });

      setEvents(eventList);
      setLoading(false);
    });
  }, [isLoggedIn]);

  if (!isLoggedIn) return <LoginScreen onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white">
        <div className="max-w-6xl mx-auto px-4 py-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699a645257284733dfa8992c/d32011a4d_VPNC_Logo_F.png" alt="VPNC Logo" className="w-10 h-10 drop-shadow-md" />
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">Veterans Plaza — Admin</h1>
                <p className="text-blue-200 text-sm">Event Management</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to={createPageUrl('Home')} className="flex items-center gap-2 text-blue-300 hover:text-white text-sm border border-blue-700 hover:border-white rounded-lg px-3 py-2 transition-colors">
              <Home className="w-4 h-4" /> Home
            </Link>
            <button onClick={handleLogout} className="flex items-center gap-2 text-blue-300 hover:text-white text-sm border border-blue-700 hover:border-white rounded-lg px-3 py-2 transition-colors">
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-slate-800">Select an Event</h2>
          <Link to={createPageUrl('EventManager')}
            className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-colors">
            <CalendarDays className="w-4 h-4" /> Manage Events
          </Link>
        </div>
        
        {loading ? (
          <div className="text-center py-12 text-slate-400">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <p>No events with registrations yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map(event => (
              <div key={event.name} className={`bg-white rounded-2xl border-2 shadow-lg overflow-hidden transition-all ${event.active ? 'border-slate-200 hover:shadow-xl hover:border-blue-400' : 'border-slate-200 opacity-60'}`}>
                <div className={`px-6 py-5 text-white ${event.active ? 'bg-gradient-to-r from-blue-900 to-blue-800' : 'bg-gradient-to-r from-slate-400 to-slate-500'}`}>
                  <h3 className="text-xl font-bold">{event.name}</h3>
                  {!event.active && <p className="text-xs text-white/70 mt-1">Coming Soon</p>}
                </div>
                
                <div className="p-6 space-y-4">
                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-blue-50 rounded-xl p-3 text-center">
                      <div className="text-2xl font-bold text-blue-900">{event.volunteers}</div>
                      <div className="text-xs text-slate-500 mt-1">Volunteers</div>
                    </div>
                    <div className="bg-emerald-50 rounded-xl p-3 text-center">
                      <div className="text-2xl font-bold text-emerald-700">{event.shifts}</div>
                      <div className="text-xs text-slate-500 mt-1">Shifts</div>
                    </div>
                    <div className="bg-purple-50 rounded-xl p-3 text-center">
                      <div className="text-2xl font-bold text-purple-700">{event.totalHours}</div>
                      <div className="text-xs text-slate-500 mt-1">Hours</div>
                    </div>
                  </div>

                  {/* Go to dashboard button */}
                  <Link
                    to={event.active ? createPageUrl(event.dashboardPage) : '#'}
                    className={`flex items-center justify-center gap-2 w-full font-bold py-3 rounded-xl transition-colors text-sm ${
                      event.active
                        ? 'bg-blue-900 hover:bg-blue-800 text-white'
                        : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {event.active ? (
                      <>
                        Manage Event <ChevronRight className="w-4 h-4" />
                      </>
                    ) : (
                      'Coming Soon'
                    )}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Contact List Link */}
      <div className="mb-8">
        <Link
          to={createPageUrl('ContactList')}
          className="flex items-center justify-between bg-white rounded-2xl border-2 border-blue-200 hover:border-blue-400 shadow-sm hover:shadow-md p-5 transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="bg-blue-100 rounded-xl p-3">
              <Users className="w-6 h-6 text-blue-800" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">Volunteer Contact List</h3>
              <p className="text-sm text-slate-500">View, manage, import, and export all volunteer contacts</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </Link>
      </div>

      {/* User Accounts Section */}
      <div className="max-w-6xl mx-auto px-4 pb-12">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">User Accounts</h2>
        <p className="text-sm text-slate-500 mb-6">All registered volunteers — click any row to expand details, manage access, or remove records.</p>
        <UserAccounts />
      </div>

      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="max-w-6xl mx-auto px-4 py-5 text-center text-sm text-slate-400">
          Veterans Plaza Admin Panel · Staff Only
        </div>
      </footer>
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Flag, Clock, CalendarDays, LogOut, Truck, Home, Archive, Edit2, X, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import VolunteerHoursVerification from '@/components/portal/VolunteerHoursVerification';
import VolunteerImpactSection from '@/components/portal/VolunteerImpactSection';
import ShiftCalendarView from '@/components/portal/ShiftCalendarView';

const EVENT_DESCRIPTIONS = {
  "Memorial Day Weekend 2026": "Veterans Plaza of Northern Colorado's Memorial Day Weekend commemoration honoring those who served and sacrificed for our country. Volunteers supported the community by staffing the information booth, assisting visitors at the digital memorial monitors, helping with setup and teardown, and welcoming veterans and their families throughout the weekend.",
  "Veterans Plaza Heroes Family Picnic 2026": "A family-friendly event celebrating our local veterans and their families with food, games, and community connection. Volunteers helped with food service, activity coordination, setup, and teardown to make the event a success."
};

const schedule = {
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

const roleColors = {
  "Storage Pick-up": "bg-amber-100 border-amber-300 text-amber-900",
  "Info Booth Setup": "bg-emerald-100 border-emerald-300 text-emerald-900",
  "Information Booth": "bg-blue-100 border-blue-300 text-blue-900",
  "Plaza Monitor Support": "bg-purple-100 border-purple-300 text-purple-900",
  "Teardown & Return": "bg-rose-100 border-rose-300 text-rose-900"
};

function LoginScreen({ onLogin }) {
  const [vpncId, setVpncId] = useState('');
  const [lastName, setLastName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotFirstName, setForgotFirstName] = useState('');
  const [forgotLastName, setForgotLastName] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [foundVpncId, setFoundVpncId] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('id')) {
      const id = params.get('id');
      const numericOnly = id.replace(/[^0-9]/g, '');
      setVpncId(numericOnly);
    }
  }, []);

  const handleForgotVpnc = async (e) => {
    e.preventDefault();
    setForgotError('');
    setFoundVpncId('');
    setForgotLoading(true);
    const shifts = await base44.entities.VolunteerShift.filter({
      first_name: forgotFirstName.trim(),
      last_name: forgotLastName.trim(),
      email: forgotEmail.trim()
    });
    if (shifts.length === 0) {
      setForgotError('No volunteer found with that information. Please check and try again.');
      setForgotLoading(false);
      return;
    }
    setFoundVpncId(shifts[0].volunteer_id);
    setForgotLoading(false);
  };

  const resetForgotModal = () => {
    setShowForgotModal(false);
    setForgotFirstName('');
    setForgotLastName('');
    setForgotEmail('');
    setForgotError('');
    setFoundVpncId('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const id = `VPNC-${vpncId.trim().toUpperCase()}`;
    const shifts = await base44.entities.VolunteerShift.filter({ volunteer_id: id });
    if (shifts.length === 0) {
      setError('No volunteer found with that ID.');
      setLoading(false);
      return;
    }
    const match = shifts[0];
    if (!match.last_name || match.last_name.trim() !== lastName.trim()) {
      setError('Last name does not match. Please check and try again.');
      setLoading(false);
      return;
    }
    onLogin(id, shifts);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex flex-col">
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white py-10">
        <div className="flex items-center justify-center gap-4">
          <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699a645257284733dfa8992c/d32011a4d_VPNC_Logo_F.png" alt="VPNC Logo" className="w-12 h-12 drop-shadow-md" />
          <div>
            <h1 className="text-3xl font-bold">Veterans Plaza</h1>
            <p className="text-blue-300 text-xs">of Northern Colorado</p>
          </div>
        </div>
        <p className="text-center text-blue-200 mt-2">Volunteer Portal — View or Manage Your Sign-Up</p>
      </div>
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-10 w-full max-w-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-1">Sign In to Your Portal</h2>
          <p className="text-sm text-slate-500 mb-1">Use the ID from your confirmation email and your last name.</p>
          <p className="text-sm text-slate-400 mb-6">Your ID looks like: <span className="font-mono font-semibold text-slate-600">VPNC-1234</span></p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Volunteer ID</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium pointer-events-none">VPNC-</span>
                <input
                  type="text"
                  placeholder="1234"
                  value={vpncId}
                  onChange={e => {
                    let val = e.target.value.replace(/[^0-9]/g, '');
                    setVpncId(val);
                  }}
                  required
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 pl-16 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Last Name <span className="font-normal text-slate-400">(case sensitive)</span></label>
              <input
                type="text"
                placeholder="e.g. Smith"
                value={lastName}
                onChange={e => setLastName(e.target.value)}
                required
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {error && <p className="text-red-600 text-sm font-medium">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-900 hover:bg-blue-800 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl transition-colors text-base"
            >
              {loading ? 'Signing in...' : 'View My Shifts'}
            </button>
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-colors text-base"
            >
              🔍 Forgot your VPNC Number?
            </button>
          </form>
          <div className="mt-6 flex flex-col items-center gap-2">
            <Link to={createPageUrl('Home')} className="flex items-center gap-1 text-sm text-blue-900 font-semibold hover:underline">
              <Home className="w-4 h-4" /> Back to Home
            </Link>
            <Link to={createPageUrl('Dashboard')} className="text-sm text-blue-500 hover:underline">View Volunteer Dashboard</Link>
            <Link to={createPageUrl('VolunteerForm')} className="text-sm text-blue-500 hover:underline">Sign up as a new volunteer</Link>
          </div>
        </div>

        {showForgotModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-800">Retrieve Your VPNC Number</h3>
                <button onClick={resetForgotModal}><X className="w-5 h-5 text-slate-400 hover:text-slate-700" /></button>
              </div>
              {foundVpncId ? (
                <div className="text-center py-6">
                  <div className="text-4xl mb-4">✅</div>
                  <p className="text-sm text-slate-600 mb-3">Your Volunteer ID:</p>
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-xl px-4 py-4 mb-6">
                    <p className="text-2xl font-bold font-mono text-blue-900">{foundVpncId}</p>
                  </div>
                  <button
                    onClick={() => {
                      const numericOnly = foundVpncId.replace(/[^0-9]/g, '');
                      setVpncId(numericOnly);
                      resetForgotModal();
                    }}
                    className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
                  >
                    Use This ID
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-sm text-slate-500 mb-4">Enter your information to find your volunteer ID.</p>
                  <form onSubmit={handleForgotVpnc} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">First Name</label>
                      <input type="text" value={forgotFirstName} onChange={e => setForgotFirstName(e.target.value)} required className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Last Name</label>
                      <input type="text" value={forgotLastName} onChange={e => setForgotLastName(e.target.value)} required className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                      <input type="email" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} required className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    {forgotError && <p className="text-red-600 text-sm font-medium">{forgotError}</p>}
                    <button type="submit" disabled={forgotLoading} className="w-full bg-blue-900 hover:bg-blue-800 disabled:bg-slate-300 text-white font-bold py-2.5 rounded-xl transition-colors text-sm">
                      {forgotLoading ? 'Searching...' : 'Find My ID'}
                    </button>
                  </form>
                  <button onClick={resetForgotModal} className="w-full text-center text-sm text-slate-400 hover:text-slate-600 py-2 mt-2">Cancel</button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VolunteerPortal() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [volunteerId, setVolunteerId] = useState('');
  const [shifts, setShifts] = useState([]);
  const [archivedShifts, setArchivedShifts] = useState([]);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [editingShift, setEditingShift] = useState(null);
  const [newTime, setNewTime] = useState('');
  const [editError, setEditError] = useState('');
  const [cancelingShift, setCancelingShift] = useState(null);
  const [showVerification, setShowVerification] = useState(false);

  useEffect(() => {
    const restoreSession = async () => {
      const savedId = localStorage.getItem('volunteerPortalId');
      const params = new URLSearchParams(window.location.search);
      const urlId = params.get('id');
      const idToLoad = urlId || savedId;
      if (!idToLoad) return;

      // Always fetch fresh from DB — never trust localStorage for shift data
      const [freshShifts, archived] = await Promise.all([
        base44.entities.VolunteerShift.filter({ volunteer_id: idToLoad }),
        base44.entities.ArchivedShift.filter({ volunteer_id: idToLoad }),
      ]);

      if (freshShifts.length > 0 || archived.length > 0) {
        setVolunteerId(idToLoad);
        setShifts(freshShifts);
        setArchivedShifts(archived);
        localStorage.setItem('volunteerPortalId', idToLoad);
        setLoggedIn(true);
      } else if (urlId) {
        // URL had an ID but no records found — don't auto-login
      } else {
        // Saved session but no records (all deleted) — clear session
        localStorage.removeItem('volunteerPortalId');
      }
    };
    restoreSession();
  }, []);

  const handleLogin = async (id, volunteerShifts) => {
    setVolunteerId(id);
    setShifts(volunteerShifts);
    localStorage.setItem('volunteerPortalId', id);
    const archived = await base44.entities.ArchivedShift.filter({ volunteer_id: id });
    setArchivedShifts(archived);
    setLoggedIn(true);
  };

  const handleEditShift = (shift) => {
    setEditingShift(shift);
    setNewTime(shift.timeslot);
    setEditError('');
  };

  const handleCancelShift = async () => {
    try {
      await base44.entities.VolunteerShift.delete(cancelingShift.id);
      const updatedShifts = shifts.filter(s => s.id !== cancelingShift.id);
      setShifts(updatedShifts);
      setCancelingShift(null);
    } catch (err) {
      console.error('Failed to cancel shift:', err);
    }
  };

  const getAvailableTimesForRole = () => {
    if (!editingShift) return [];
    const daySchedule = schedule[editingShift.date];
    if (!daySchedule) return [];
    const roleSchedule = daySchedule[editingShift.role];
    if (!roleSchedule) return [];
    return roleSchedule.times;
  };

  const handleSaveTime = async () => {
    if (!newTime || newTime === editingShift.timeslot) {
      setEditError('Please select a different time.');
      return;
    }
    try {
      const parseHours = (timeslot) => {
        if (!timeslot.includes(' - ')) return 2;
        const [start, end] = timeslot.split(' - ');
        const toMinutes = (t) => {
          const [time, period] = t.split(' ');
          let [h, m] = time.split(':').map(Number);
          if (period === 'PM' && h !== 12) h += 12;
          if (period === 'AM' && h === 12) h = 0;
          return h * 60 + m;
        };
        return (toMinutes(end) - toMinutes(start)) / 60;
      };
      await base44.entities.VolunteerShift.update(editingShift.id, {
        timeslot: newTime,
        hours: parseHours(newTime)
      });
      const updatedShift = { ...editingShift, timeslot: newTime, hours: parseHours(newTime) };
      const updatedShifts = shifts.map(s => s.id === editingShift.id ? updatedShift : s);
      setShifts(updatedShifts);
      // Sync to Google Sheets in background
      base44.functions.invoke('syncVolunteerToGoogleSheets', updatedShift)
        .catch(err => console.error('Failed to sync to Google Sheet:', err));
      setEditingShift(null);
      setNewTime('');
    } catch (err) {
      setEditError('Failed to update shift. Please try again.');
    }
  };

  if (!loggedIn) return <LoginScreen onLogin={handleLogin} />;

  const firstName = shifts[0]?.first_name || archivedShifts[0]?.first_name || '';
  const rawLastName = shifts[0]?.last_name || archivedShifts[0]?.last_name || '';
  const lastName = rawLastName.toLowerCase() === firstName.toLowerCase() ? '' : rawLastName;
  const upcomingHours = shifts.reduce((sum, s) => sum + (s.hours || 0), 0);
  const archivedHours = archivedShifts.reduce((sum, s) => sum + (s.hours || 0), 0);
  const totalHours = upcomingHours + archivedHours;
  const totalShifts = shifts.length + archivedShifts.length;
  const allEventNames = new Set([...shifts.map(s => s.event), ...archivedShifts.map(s => s.event)]);
  const totalEvents = Array.from(allEventNames).filter(Boolean).length;

  const byEvent = {};
  shifts.forEach(s => {
    const ev = s.event || 'Veterans Plaza';
    if (!byEvent[ev]) byEvent[ev] = {};
    if (!byEvent[ev][s.date]) byEvent[ev][s.date] = [];
    byEvent[ev][s.date].push(s);
  });

  const byEventArchived = {};
  archivedShifts.forEach(s => {
    const ev = s.event || 'Veterans Plaza';
    if (!byEventArchived[ev]) byEventArchived[ev] = {};
    if (!byEventArchived[ev][s.date]) byEventArchived[ev][s.date] = [];
    byEventArchived[ev][s.date].push(s);
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white">
        <div className="max-w-3xl mx-auto px-4 py-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699a645257284733dfa8992c/d32011a4d_VPNC_Logo_F.png" alt="VPNC Logo" className="w-10 h-10 drop-shadow-md" />
              <div>
                <h1 className="text-2xl font-bold">Veterans Plaza</h1>
                <p className="text-blue-300 text-xs">of Northern Colorado</p>
              </div>
            </div>
            <p className="text-blue-200 text-sm mt-1">Volunteer Portal</p>
          </div>
          <div className="flex items-center gap-2">
            <Link to={createPageUrl('Home')} className="flex items-center gap-2 text-blue-300 hover:text-white text-sm border border-blue-700 hover:border-white rounded-lg px-3 py-2 transition-colors">
              <Home className="w-4 h-4" /> Home
            </Link>
            <button
              onClick={() => {
                localStorage.removeItem('volunteerPortalId');
                localStorage.removeItem('volunteerPortalShifts');
                setLoggedIn(false);
              }}
              className="flex items-center gap-2 text-blue-300 hover:text-white text-sm border border-blue-700 hover:border-white rounded-lg px-3 py-2 transition-colors"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Welcome card */}
        <div className="bg-white rounded-2xl border-2 border-red-600 shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Welcome, {firstName} {lastName}!</h2>
          <p className="text-slate-500 mt-1 font-mono text-sm">{volunteerId}</p>
          <div className="flex gap-6 mt-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-900">{shifts.length}</div>
              <div className="text-xs text-slate-500 mt-1">Upcoming Shifts</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-slate-600">{archivedShifts.length}</div>
              <div className="text-xs text-slate-500 mt-1">Completed Shifts</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-emerald-700">{totalHours}</div>
              <div className="text-xs text-slate-500 mt-1">Total Hours</div>
            </div>
          </div>
          <div className="mt-5 pt-5 border-t border-slate-100 flex flex-col gap-2">
            <Link
              to={createPageUrl('Dashboard')}
              className="flex items-center gap-2 bg-blue-100 hover:bg-blue-200 text-blue-900 font-bold px-5 py-3 rounded-xl transition-colors text-sm w-full justify-center"
            >
              📋 View Full Volunteer Schedule & Dashboard
            </Link>
            <button
              onClick={() => setShowVerification(true)}
              className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-5 py-3 rounded-xl transition-colors text-sm w-full justify-center"
            >
              <FileText className="w-4 h-4" />
              Generate Verification of Volunteer Hours Form
            </button>
          </div>
        </div>

        {/* Impact Section */}
        <VolunteerImpactSection
          completedHours={archivedHours}
          scheduledHours={upcomingHours}
          totalEvents={totalEvents}
          totalShifts={totalShifts}
        />

        {/* Tabs for upcoming/calendar/archived */}
        <div className="flex gap-2 mb-6 border-b border-slate-200 overflow-x-auto">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'upcoming' ? 'border-blue-800 text-blue-900' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            📋 My Shifts
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'calendar' ? 'border-blue-800 text-blue-900' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <CalendarDays className="w-4 h-4" /> Calendar View
          </button>
          <button
            onClick={() => setActiveTab('archived')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'archived' ? 'border-blue-800 text-blue-900' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Archive className="w-4 h-4" /> Completed ({archivedShifts.length})
          </button>
        </div>

        {/* Upcoming shifts */}
        {activeTab === 'upcoming' && (
          <div>
            <p className="text-sm text-slate-400 mb-4">Please arrive a few minutes early for each shift. If you have questions, contact the volunteer coordinator.</p>
            {shifts.length === 0 ? (
              <div className="bg-white rounded-2xl border-2 border-red-600 shadow-lg p-8 text-center text-slate-500">
                <p>No upcoming shifts scheduled.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.entries(byEvent).map(([eventName, dateMap]) => (
                  <div key={eventName}>
                    <div className="mb-4">
                      <h3 className="text-xl font-bold text-blue-900 mb-1">{eventName}</h3>
                      {EVENT_DESCRIPTIONS[eventName] && (
                        <p className="text-sm text-slate-500 leading-relaxed">{EVENT_DESCRIPTIONS[eventName]}</p>
                      )}
                    </div>
                    <div className="space-y-3">
                      {Object.entries(dateMap).map(([date, dateShifts]) => (
                        <div key={date} className="bg-white rounded-2xl border-2 border-red-600 shadow-lg overflow-hidden">
                          <div className="bg-blue-950 text-white px-5 py-3 font-bold">{date}</div>
                          <div className="divide-y divide-slate-100">
                            {dateShifts.map((s, i) => (
                              <div key={i} className="p-4 flex items-start justify-between gap-4">
                                <div>
                                  <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${roleColors[s.role] || 'bg-slate-100 border-slate-300 text-slate-800'}`}>
                                    {s.role}
                                  </span>
                                  <div className="flex items-center gap-2 mt-2 text-slate-700">
                                    <Clock className="w-4 h-4 text-slate-400" />
                                    <span className="text-sm font-medium">{s.timeslot}</span>
                                  </div>
                                  {s.has_truck && s.has_truck !== 'N/A' && (
                                    <div className="flex items-center gap-2 mt-1 text-amber-700 text-sm">
                                      <Truck className="w-4 h-4" />
                                      Truck: {s.has_truck}
                                    </div>
                                  )}
                                </div>
                                <div className="flex flex-col items-end gap-2 shrink-0">
                                  <div>
                                    <div className="text-xl font-bold text-blue-900">{s.hours || '—'}</div>
                                    <div className="text-xs text-slate-400">hrs</div>
                                  </div>
                                  <div className="flex gap-1">
                                    <button
                                      onClick={() => handleEditShift(s)}
                                      className="flex items-center gap-1 text-xs bg-blue-100 text-blue-700 hover:bg-blue-200 px-2 py-1 rounded transition-colors"
                                    >
                                      <Edit2 className="w-3 h-3" /> Edit time
                                    </button>
                                    <button
                                      onClick={() => setCancelingShift(s)}
                                      className="text-xs bg-red-100 text-red-700 hover:bg-red-200 px-2 py-1 rounded transition-colors"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Calendar view */}
        {activeTab === 'calendar' && (
          <ShiftCalendarView shifts={shifts} />
        )}

        {/* Archived shifts */}
        {activeTab === 'archived' && (
          <div>
            <p className="text-sm text-slate-400 mb-4">Your completed shifts and volunteer hours across all events.</p>
            {archivedShifts.length === 0 ? (
              <div className="bg-white rounded-2xl border-2 border-red-600 shadow-lg p-8 text-center text-slate-500">
                <p>No completed shifts yet.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.entries(byEventArchived).map(([eventName, dateMap]) => (
                  <div key={eventName}>
                    <div className="mb-4">
                      <h3 className="text-xl font-bold text-slate-800 mb-1">{eventName}</h3>
                      {EVENT_DESCRIPTIONS[eventName] && (
                        <p className="text-sm text-slate-500 leading-relaxed">{EVENT_DESCRIPTIONS[eventName]}</p>
                      )}
                    </div>
                    <div className="space-y-3">
                      {Object.entries(dateMap).map(([date, dateShifts]) => (
                        <div key={date} className="bg-white rounded-2xl border-2 border-red-600 shadow-lg overflow-hidden">
                          <div className="bg-slate-700 text-white px-5 py-3 font-bold">{date}</div>
                          <div className="divide-y divide-slate-100">
                            {dateShifts.map((s, i) => (
                              <div key={i} className="p-4 flex items-start justify-between gap-4">
                                <div>
                                  <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${roleColors[s.role] || 'bg-slate-100 border-slate-300 text-slate-800'}`}>
                                    {s.role}
                                  </span>
                                  <div className="flex items-center gap-2 mt-2 text-slate-700">
                                    <Clock className="w-4 h-4 text-slate-400" />
                                    <span className="text-sm font-medium">{s.timeslot}</span>
                                  </div>
                                  {s.checked_in && (
                                    <div className="flex items-center gap-2 mt-1 text-emerald-700 text-sm">
                                      <Flag className="w-4 h-4" /> Checked in
                                    </div>
                                  )}
                                </div>
                                <div className="text-right shrink-0">
                                  <div className="text-xl font-bold text-slate-700">{s.hours || '—'}</div>
                                  <div className="text-xs text-slate-400">hrs</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <p className="text-center text-sm text-slate-400 mt-8">
          Questions? Contact the Veterans Plaza volunteer coordinator.
        </p>
      </div>

      {/* Cancel Shift Modal */}
      {cancelingShift && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800">Cancel Shift?</h3>
              <button onClick={() => setCancelingShift(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-sm text-slate-600 mb-6">
              Are you sure you want to cancel your shift on {cancelingShift.date} ({cancelingShift.role})? This action cannot be undone.
            </p>
            <div className="flex gap-2">
              <button onClick={handleCancelShift} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-sm transition-colors">Cancel Shift</button>
              <button onClick={() => setCancelingShift(null)} className="flex-1 border border-slate-300 text-slate-600 font-medium py-2.5 rounded-xl text-sm hover:bg-slate-50 transition-colors">Keep Shift</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Time Modal */}
      {editingShift && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800">Change Shift Time</h3>
              <button onClick={() => setEditingShift(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-sm text-slate-600 mb-4">{editingShift.date} • {editingShift.role}</p>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Select New Time</label>
              <select
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
              >
                {getAvailableTimesForRole().map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
              {editError && <p className="text-red-600 text-sm font-medium mb-3">{editError}</p>}
              <div className="flex gap-2">
                <button onClick={handleSaveTime} className="flex-1 bg-blue-900 hover:bg-blue-800 text-white font-bold py-2.5 rounded-xl text-sm transition-colors">Save Change</button>
                <button onClick={() => setEditingShift(null)} className="flex-1 border border-slate-300 text-slate-600 font-medium py-2.5 rounded-xl text-sm hover:bg-slate-50 transition-colors">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="border-t border-slate-200 bg-white mt-4">
        <div className="max-w-3xl mx-auto px-4 py-5 text-center text-sm text-slate-400">
          Veterans Plaza Volunteer Program · Memorial Day Weekend 2026
        </div>
      </footer>

      {showVerification && (
        <VolunteerHoursVerification
          firstName={firstName}
          lastName={lastName}
          volunteerId={volunteerId}
          archivedShifts={archivedShifts}
          upcomingShifts={shifts}
          onClose={() => setShowVerification(false)}
        />
      )}
    </div>
  );
}
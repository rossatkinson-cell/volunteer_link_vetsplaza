import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { CheckCircle, Search, Home, Clock, Users, QrCode } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { QRCodeSVG } from 'qrcode.react';

const roleColors = {
  "Storage Pick-up": "bg-amber-100 border-amber-300 text-amber-900",
  "Info Booth Setup": "bg-emerald-100 border-emerald-300 text-emerald-900",
  "Information Booth": "bg-blue-100 border-blue-300 text-blue-900",
  "Plaza Monitor Support": "bg-purple-100 border-purple-300 text-purple-900",
  "Teardown & Return": "bg-rose-100 border-rose-300 text-rose-900"
};

// The schedule date labels that map to each real calendar date
const DATE_MAP = {
  "Thursday, May 21": new Date(2026, 4, 21),
  "Friday, May 22": new Date(2026, 4, 22),
  "Saturday, May 23": new Date(2026, 4, 23),
  "Sunday, May 24": new Date(2026, 4, 24),
  "Monday, May 25": new Date(2026, 4, 25),
};

function getTodayLabel() {
  const now = new Date();
  for (const [label, date] of Object.entries(DATE_MAP)) {
    if (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate()
    ) {
      return label;
    }
  }
  return null; // not an event day
}

export default function CheckIn() {
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [step, setStep] = useState('search'); // 'search' | 'disambiguate' | 'confirm' | 'success'
  const [allShifts, setAllShifts] = useState([]);
  const [matches, setMatches] = useState([]); // volunteers matching last name (for disambiguation)
  const [todayShifts, setTodayShifts] = useState([]); // shifts for the resolved volunteer today
  const [checkedIn, setCheckedIn] = useState({}); // shiftId -> true
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [todayLabel, setTodayLabel] = useState(null);
  const [overrideDay, setOverrideDay] = useState(''); // for non-event days, allow picking

  useEffect(() => {
    setTodayLabel(getTodayLabel());
    base44.entities.VolunteerShift.list().then(setAllShifts);
  }, []);

  const activeDay = todayLabel || overrideDay;

  const handleSearch = (e) => {
    e.preventDefault();
    setError('');
    const last = lastName.trim().toLowerCase();
    if (!last) return;

    // Find all volunteers with this last name who have a shift today
    const dayShifts = allShifts.filter(
      s => s.last_name?.trim().toLowerCase() === last && s.date === activeDay
    );

    if (dayShifts.length === 0) {
      setError(`No volunteer named "${lastName}" has shifts scheduled for today (${activeDay || 'unknown date'}).`);
      return;
    }

    // Group by volunteer_id
    const byVol = {};
    dayShifts.forEach(s => {
      if (!byVol[s.volunteer_id]) byVol[s.volunteer_id] = s;
    });
    const uniqueVols = Object.values(byVol);

    if (uniqueVols.length > 1) {
      // Multiple people share this last name — need first name
      setMatches(uniqueVols);
      setStep('disambiguate');
    } else {
      // Unique match
      const shifts = dayShifts.filter(s => s.volunteer_id === uniqueVols[0].volunteer_id);
      // Pre-populate checked-in state from existing checked_in field
      const preChecked = {};
      shifts.forEach(s => { if (s.checked_in) preChecked[s.id] = true; });
      setCheckedIn(preChecked);
      setTodayShifts(shifts);
      setStep('confirm');
    }
  };

  const handleDisambiguate = (e) => {
    e.preventDefault();
    setError('');
    const first = firstName.trim().toLowerCase();
    const match = matches.find(v => v.first_name?.trim().toLowerCase() === first);
    if (!match) {
      setError('No matching volunteer found with that first name.');
      return;
    }
    const shifts = allShifts.filter(
      s => s.volunteer_id === match.volunteer_id && s.date === activeDay
    );
    const preChecked = {};
    shifts.forEach(s => { if (s.checked_in) preChecked[s.id] = true; });
    setCheckedIn(preChecked);
    setTodayShifts(shifts);
    setStep('confirm');
  };

  const handleCheckIn = async () => {
    setLoading(true);
    const toCheckIn = todayShifts.filter(s => checkedIn[s.id]);
    for (const s of toCheckIn) {
      await base44.entities.VolunteerShift.update(s.id, { checked_in: true });
    }
    setLoading(false);
    setStep('success');
  };

  const reset = () => {
    setLastName('');
    setFirstName('');
    setStep('search');
    setMatches([]);
    setTodayShifts([]);
    setCheckedIn({});
    setError('');
  };

  const volunteer = todayShifts[0];

  const checkInUrl = `${window.location.origin}${window.location.pathname.replace(/\/[^/]*$/, '')}/#/CheckIn`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white py-8">
        <div className="max-w-lg mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699a645257284733dfa8992c/d32011a4d_VPNC_Logo_F.png" alt="VPNC Logo" className="w-12 h-12 drop-shadow-md" />
            <div className="text-left">
              <h1 className="text-2xl font-bold">Veterans Plaza</h1>
              <p className="text-blue-300 text-xs">of Northern Colorado</p>
            </div>
          </div>
          <p className="text-blue-200 text-lg font-semibold mt-1">Volunteer Check-In</p>
          {activeDay && <p className="text-blue-300 text-sm mt-1">{activeDay}</p>}
          <div className="flex justify-center mt-3">
            <Link to={createPageUrl('Home')} className="flex items-center gap-1 bg-white/15 hover:bg-white/25 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors">
              <Home className="w-3 h-3" /> Home
            </Link>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-start justify-center px-4 py-10">
        <div className="w-full max-w-md">

          {/* Not an event day — let staff pick day */}
          {!todayLabel && step === 'search' && (
            <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 mb-5 text-sm text-amber-800">
              <p className="font-semibold mb-2">⚠ Today is not a scheduled event day.</p>
              <p className="mb-3">Staff can still use this kiosk by selecting a day manually:</p>
              <select value={overrideDay} onChange={e => setOverrideDay(e.target.value)}
                className="w-full border-2 border-amber-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white">
                <option value="">— Select a day —</option>
                {Object.keys(DATE_MAP).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          )}

          {/* ── Step: Search by last name ── */}
          {step === 'search' && (
            <div className="bg-white rounded-2xl border-2 border-red-600 shadow-lg p-7">
              <div className="flex items-center gap-2 mb-1">
                <Search className="w-5 h-5 text-blue-900" />
                <h2 className="text-xl font-bold text-slate-800">Check In</h2>
              </div>
              <p className="text-slate-500 text-sm mb-6">Enter your last name to find your shifts for today.</p>
              <form onSubmit={handleSearch} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={e => setLastName(e.target.value)}
                    autoFocus
                    required
                    placeholder="e.g. Smith"
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {error && <p className="text-red-600 text-sm font-medium">{error}</p>}
                <button type="submit" disabled={!activeDay}
                  className="w-full bg-blue-900 hover:bg-blue-800 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl transition-colors text-base">
                  Find My Shifts →
                </button>
              </form>
            </div>
          )}

          {/* ── Step: Disambiguate by first name ── */}
          {step === 'disambiguate' && (
            <div className="bg-white rounded-2xl border-2 border-red-600 shadow-lg p-7">
              <div className="flex items-center gap-2 mb-1">
                <Users className="w-5 h-5 text-blue-900" />
                <h2 className="text-xl font-bold text-slate-800">Multiple Matches</h2>
              </div>
              <p className="text-slate-500 text-sm mb-6">
                There are {matches.length} volunteers with the last name <strong>"{lastName}"</strong> today. Please enter your first name to continue.
              </p>
              <form onSubmit={handleDisambiguate} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                    autoFocus
                    required
                    placeholder="e.g. Jane"
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {error && <p className="text-red-600 text-sm font-medium">{error}</p>}
                <button type="submit"
                  className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold py-3 rounded-xl transition-colors text-base">
                  Continue →
                </button>
                <button type="button" onClick={reset} className="w-full text-sm text-slate-400 hover:text-slate-600 py-1">← Back</button>
                </form>
                </div>
                )}

                {/* QR Code card for phone check-in — moved below check-in box */}
                {step === 'search' && (
                <Link to={createPageUrl('CheckIn')} className="bg-white rounded-2xl border-2 border-red-600 shadow-lg p-5 mt-5 flex flex-col items-center text-center hover:shadow-xl transition-shadow">
                <div className="flex items-center gap-2 mb-2 text-slate-700">
                <QrCode className="w-5 h-5 text-blue-900" />
                <span className="font-bold text-sm">Check in from your phone</span>
                </div>
                <p className="text-xs text-slate-400 mb-4">Scan with your phone's camera to open this page</p>
                <div className="p-3 bg-white border-2 border-slate-100 rounded-xl inline-block">
                <QRCodeSVG value={checkInUrl} size={160} bgColor="#ffffff" fgColor="#1e3a5f" level="M" />
                </div>
                <p className="text-xs text-slate-300 mt-3 font-mono break-all">{checkInUrl}</p>
                </Link>
                )}

          {/* ── Step: Confirm shifts ── */}
          {step === 'confirm' && volunteer && (
            <div className="bg-white rounded-2xl border-2 border-red-600 shadow-lg p-7">
              <h2 className="text-xl font-bold text-slate-800 mb-0.5">
                Hi, {volunteer.first_name}! 👋
              </h2>
              <p className="text-slate-500 text-sm mb-5">Here are your shifts for today. Check off the ones you're checking in for.</p>

              <div className="space-y-3 mb-6">
                {todayShifts.map(s => {
                  const isChecked = !!checkedIn[s.id];
                  const alreadyDone = s.checked_in;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => !alreadyDone && setCheckedIn(prev => ({ ...prev, [s.id]: !prev[s.id] }))}
                      className={`w-full text-left rounded-xl border-2 px-4 py-4 transition-all ${
                        alreadyDone
                          ? 'bg-emerald-50 border-emerald-400 cursor-default'
                          : isChecked
                          ? 'bg-emerald-50 border-emerald-500 shadow-sm'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          alreadyDone || isChecked ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300'
                        }`}>
                          {(alreadyDone || isChecked) && <CheckCircle className="w-4 h-4 text-white" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${roleColors[s.role] || 'bg-slate-100 border-slate-200 text-slate-700'}`}>{s.role}</span>
                          <div className="flex items-center gap-1 mt-1.5 text-slate-600 text-sm">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {s.timeslot}
                          </div>
                        </div>
                        {alreadyDone && <span className="text-xs text-emerald-600 font-semibold shrink-0">Already checked in</span>}
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={handleCheckIn}
                disabled={loading || Object.values(checkedIn).every(v => !v)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold py-3.5 rounded-xl transition-colors text-base"
              >
                {loading ? 'Checking in...' : '✅ Confirm Check-In'}
              </button>
              <button onClick={reset} className="w-full text-sm text-slate-400 hover:text-slate-600 py-2 mt-1">← Start over</button>
            </div>
          )}

          {/* ── Step: Success ── */}
          {step === 'success' && volunteer && (
            <div className="bg-white rounded-2xl border-2 border-red-600 shadow-lg p-7 text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">You're checked in!</h2>
              <p className="text-slate-500 mb-1">
                Thank you, <strong>{volunteer.first_name} {volunteer.last_name}</strong>!
              </p>
              <p className="text-slate-400 text-sm mb-7">
                We appreciate your service to our veteran community.
              </p>
              <button onClick={reset}
                className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold py-3 rounded-xl transition-colors">
                Check In Another Volunteer
              </button>
            </div>
          )}

        </div>
      </div>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-lg mx-auto px-4 py-4 text-center text-xs text-slate-400">
          Veterans Plaza Volunteer Check-In · Memorial Day Weekend 2026
        </div>
      </footer>
    </div>
  );
}
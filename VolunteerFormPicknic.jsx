import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Flag, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import AvailabilityPanel from '@/components/AvailabilityPanel';
import SponsorsSection from '@/components/SponsorsSection';

const schedule = {
  "Saturday, July 26": {
    "Setup Volunteer": ["9:00 AM - 11:00 AM"],
    "Games Volunteer": ["10:30 AM - 1:00 PM", "1:00 PM - 3:30 PM"],
    "Food Service Volunteer": ["11:00 AM - 2:00 PM"],
    "Teardown Volunteer": ["2:30 PM - 4:30 PM"]
  }
};

const limits = {
  "Setup Volunteer": 6,
  "Games Volunteer": 8,
  "Food Service Volunteer": 8,
  "Teardown Volunteer": 6
};

function parseHours(timeslot) {
  if (!timeslot.includes(' - ')) return 1;
  const [start, end] = timeslot.split(' - ');
  const toMinutes = (t) => {
    const [time, period] = t.split(' ');
    let [h, m] = time.split(':').map(Number);
    if (period === 'PM' && h !== 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;
    return h * 60 + m;
  };
  return (toMinutes(end) - toMinutes(start)) / 60;
}

export default function VolunteerFormPicknic() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedShifts, setSelectedShifts] = useState([]);
  const [bookings, setBookings] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successId, setSuccessId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [expandedRole, setExpandedRole] = useState(null);
  const [dbRoleDescriptions, setDbRoleDescriptions] = useState({});

  useEffect(() => {
    base44.entities.VEvent.list().then(events => {
      const picnic = events.find(e => e.name === 'Veterans Plaza Heroes Family Picnic 2026');
      if (picnic?.role_descriptions) setDbRoleDescriptions(picnic.role_descriptions);
    });
    base44.entities.VolunteerShift.filter({ event: "Veterans Plaza Heroes Family Picnic 2026" }).then((allShifts) => {
      const counts = {};
      allShifts.forEach(s => {
        const key = `${s.date}|${s.role}|${s.timeslot}`;
        counts[key] = (counts[key] || 0) + 1;
      });
      setBookings(counts);
    });
  }, []);

  const EVENT_DATE = "Saturday, July 26";
  const availableRoles = Object.keys(schedule[EVENT_DATE]);
  const availableTimes = selectedRole ? schedule[EVENT_DATE][selectedRole] : [];

  const EVENT_DATE_CONST = "Saturday, July 26";

  const isSlotFull = (role, time) => {
    const key = `${EVENT_DATE_CONST}|${role}|${time}`;
    return (bookings[key] || 0) >= (limits[role] || 1);
  };

  const isShiftSelected = (role, time) =>
    selectedShifts.some(s => s.date === EVENT_DATE_CONST && s.role === role && s.time === time);

  const toggleShift = (role, time) => {
    if (isSlotFull(role, time) && !isShiftSelected(role, time)) return;
    setSelectedShifts(prev => {
      const exists = prev.findIndex(s => s.date === EVENT_DATE_CONST && s.role === role && s.time === time);
      if (exists > -1) return prev.filter((_, i) => i !== exists);
      return [...prev, { date: EVENT_DATE_CONST, role, time }];
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedShifts.length === 0) return;
    setIsSubmitting(true);
    setErrorMsg('');

    const fullSlots = selectedShifts.filter(s => isSlotFull(s.date, s.role, s.time) && !isShiftSelected(s.date, s.role, s.time));
    if (fullSlots.length > 0) {
      setErrorMsg("Some slots just filled up:\n" + fullSlots.map(s => `${s.role} on ${s.date} at ${s.time}`).join('\n'));
      setIsSubmitting(false);
      return;
    }

    const allShifts = await base44.entities.VolunteerShift.list();
    const existingShift = allShifts.find(
      s => s.email && s.email.trim().toLowerCase() === email.trim().toLowerCase() &&
           s.last_name && s.last_name.trim().toLowerCase() === lastName.trim().toLowerCase()
    );
    const id = existingShift ? existingShift.volunteer_id : "VPNC-" + Math.floor(1000 + Math.random() * 9000);

    for (const s of selectedShifts) {
      const shiftData = {
        volunteer_id: id,
        event: "Veterans Plaza Heroes Family Picnic 2026",
        first_name: firstName,
        last_name: lastName,
        email: email,
        phone: phone,
        has_truck: 'N/A',
        date: s.date,
        role: s.role,
        timeslot: s.time,
        hours: parseHours(s.time)
      };
      
      await base44.entities.VolunteerShift.create(shiftData);
    }

    const shiftList = selectedShifts.map(s => `• ${s.date} — ${s.role} (${s.time})`).join('\n');
    await base44.integrations.Core.SendEmail({
      to: email,
      subject: "Your Veterans Plaza Heroes Family Picnic Sign-Up Confirmation",
      body: `Hi ${firstName},\n\nThank you for signing up to volunteer at the Heroes Family Picnic 2026!\n\nYour Volunteer ID is: ${id}\n\nYour scheduled shifts:\n${shiftList}\n\nWe can't wait to see you there!\n\n— The Veterans Plaza Volunteer Team`
    });

    setSuccessId(id);
    setIsSubmitting(false);
  };

  if (successId) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
        <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white py-10">
          <div className="flex items-center justify-center gap-3">
            <Flag className="w-7 h-7 text-red-400" />
            <h1 className="text-3xl font-bold">Veterans Plaza</h1>
            <Flag className="w-7 h-7 text-red-400" />
          </div>
          <p className="text-center text-blue-200 mt-2">Heroes Family Picnic 2026 — Sign-Up Complete!</p>
        </div>
        <div className="max-w-xl mx-auto px-4 py-12 text-center">
          <div className="bg-white rounded-2xl shadow-md p-10 border border-slate-100">
            <p className="text-slate-500 mb-2 text-sm">Your Volunteer ID is:</p>
            <div className="text-4xl font-bold text-blue-900 mb-5">{successId}</div>
            <p className="text-slate-600 mb-6">
              A confirmation email has been sent to your inbox with your shifts.
            </p>
            <Link
              to={createPageUrl('Home')}
              className="inline-block bg-blue-900 hover:bg-blue-800 text-white font-semibold px-8 py-3 rounded-xl transition-colors w-full text-center"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Merge hardcoded fallbacks with any overrides from the database
  const fallbackDescriptions = {
    "Setup Volunteer": { icon: "🏕️", short: "Help set up tents and tables for the event (9:00–11:00 AM).", detail: "" },
    "Games Volunteer": { icon: "🎮", short: "Operate one of 8 games — first or second shift (10:30 AM–1:00 PM or 1:00–3:30 PM).", detail: "" },
    "Food Service Volunteer": { icon: "🍽️", short: "Help serve food and manage the lunch line (11:00 AM–2:00 PM).", detail: "" },
    "Teardown Volunteer": { icon: "📦", short: "Help take down tents and clean up after the event (2:30–4:30 PM).", detail: "" }
  };
  const roleDescriptions = {};
  Object.keys(schedule["Saturday, July 26"]).forEach(role => {
    roleDescriptions[role] = { ...fallbackDescriptions[role], ...dbRoleDescriptions[role] };
  });

  const roleOrder = Object.keys(schedule["Saturday, July 26"]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white py-10">
        <div className="flex items-center justify-center gap-4 mb-4">
          <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699a645257284733dfa8992c/d32011a4d_VPNC_Logo_F.png" alt="VPNC Logo" className="w-14 h-14 drop-shadow-md" />
          <div>
            <h1 className="text-4xl font-bold">Veterans Plaza</h1>
            <p className="text-blue-300 text-sm">of Northern Colorado</p>
          </div>
        </div>
        {/* Prominent Event Title */}
        <div className="text-center mb-2">
          <div className="inline-block bg-emerald-600 text-white font-extrabold text-2xl md:text-3xl px-8 py-3 rounded-2xl shadow-lg tracking-wide">
            🍔 Heroes Family Picnic 2026
          </div>
        </div>
        <p className="text-center text-blue-200 text-base mt-3">Saturday, July 26, 2026 · Fort Collins, CO</p>
        <p className="text-center text-blue-300 text-sm mt-1">Volunteer Sign-Up</p>
        <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
          <Link to={createPageUrl('Home')} className="bg-white/15 hover:bg-white/25 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-1">
            <Home className="w-4 h-4" /> Home
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col lg:flex-row gap-8 items-start">

        {/* Left: Form */}
        <div className="flex-1 min-w-0">

        {/* Step 1: About the roles */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-full bg-blue-900 text-white flex items-center justify-center font-bold text-lg shrink-0">1</div>
            <h2 className="text-2xl font-bold text-slate-800">Learn About the Volunteer Roles</h2>
          </div>
          <p className="text-slate-600 text-base mb-4 ml-12">Click any role to read a full description before you sign up.</p>
          <div className="space-y-3">
            {roleOrder.map(role => {
              const info = roleDescriptions[role];
              const isOpen = expandedRole === role;
              return (
                <div key={role} className="bg-white border-2 border-slate-200 rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedRole(isOpen ? null : role)}
                    className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{info.icon}</span>
                      <div>
                        <div className="text-lg font-bold text-slate-800">{role}</div>
                        <div className="text-sm text-slate-500 mt-0.5">{info.short}</div>
                      </div>
                    </div>
                    <span className="text-2xl text-slate-400 ml-4">{isOpen ? '▲' : '▼'}</span>
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 border-t border-slate-100 bg-blue-50">
                      <p className="text-base text-slate-700 leading-relaxed">{info.detail}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 2: Personal Info */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-full bg-blue-900 text-white flex items-center justify-center font-bold text-lg shrink-0">2</div>
              <h2 className="text-2xl font-bold text-slate-800">Your Contact Information</h2>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-base font-semibold text-slate-700 mb-2">First Name</label>
                  <input required value={firstName} onChange={e => setFirstName(e.target.value)}
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-base font-semibold text-slate-700 mb-2">Last Name</label>
                  <input required value={lastName} onChange={e => setLastName(e.target.value)}
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-base font-semibold text-slate-700 mb-2">Email Address</label>
                <input required type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-base font-semibold text-slate-700 mb-2">Phone Number</label>
                <input required type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
            </div>
          </div>

          {/* Step 3: Pick shifts */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-full bg-blue-900 text-white flex items-center justify-center font-bold text-lg shrink-0">3</div>
              <h2 className="text-2xl font-bold text-slate-800">Choose Your Shifts</h2>
            </div>
            <p className="text-base text-slate-500 mb-2 ml-12">You can sign up for more than one role!</p>
            <p className="text-base text-slate-400 mb-5 ml-12 text-sm">Step 1: Pick a role → Step 2: Click the time(s) you want. Green = selected.</p>

            <div className="space-y-5">
              {/* Role picker buttons */}
              <div>
                <label className="block text-base font-semibold text-slate-700 mb-2">Which role would you like to fill?</label>
                <div className="flex flex-wrap gap-2">
                  {roleOrder.map(r => {
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setSelectedRole(r)}
                        className={`px-4 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all
                          ${selectedRole === r
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-emerald-400 hover:bg-emerald-50'}`}
                      >
                        {selectedRole === r && <span className="mr-1.5">✓</span>}{r}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time picker buttons */}
              {availableTimes.length > 0 && (
                <div>
                  <label className="block text-base font-semibold text-slate-700 mb-3">
                    Click a time to add it to your schedule:
                    <span className="text-slate-400 font-normal"> (click again to remove)</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {availableTimes.map(time => {
                      const full = isSlotFull(selectedRole, time);
                      const selected = isShiftSelected(selectedRole, time);
                      return (
                        <button
                          key={time}
                          type="button"
                          disabled={full && !selected}
                          onClick={() => toggleShift(selectedRole, time)}
                          className={`px-4 py-4 rounded-xl border-2 text-base transition-all font-semibold text-left
                            ${selected
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                              : full
                              ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                              : 'bg-white border-slate-300 hover:border-emerald-400 hover:bg-emerald-50 text-slate-700'}`}
                        >
                          {selected && <span className="mr-2">✓</span>}
                          {time}
                          {full && !selected && <span className="block text-xs font-normal mt-1 text-slate-400">This slot is full</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Selected shifts summary */}
          {selectedShifts.length > 0 && (
            <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-5">
              <h3 className="text-lg font-bold text-emerald-800 mb-3">✅ Your Selected Shifts:</h3>
              <ul className="space-y-2">
                {selectedShifts.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-base text-emerald-800">
                    <span className="mt-0.5">•</span>
                    <span><strong>{s.role}</strong> ({s.time})</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {errorMsg && (
            <div className="text-red-700 text-base font-medium bg-red-50 border-2 border-red-300 rounded-xl p-4 whitespace-pre-line">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={selectedShifts.length === 0 || isSubmitting}
            className="w-full bg-blue-900 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-5 rounded-2xl transition-colors text-xl"
          >
            {isSubmitting ? 'Submitting your sign-up...' : selectedShifts.length > 0 ? '✔ Complete My Sign-Up' : 'Complete My Sign-Up'}
          </button>

          {selectedShifts.length === 0 && (
            <p className="text-center text-slate-400 text-sm">Please select at least one shift above to continue.</p>
          )}
        </form>
        </div>

      </div>

      <div className="max-w-6xl mx-auto px-4 pb-10">
        <SponsorsSection />
      </div>

      <footer className="border-t border-slate-200 bg-white mt-4">
        <div className="max-w-4xl mx-auto px-4 py-6 text-center text-base text-slate-500">
          Veterans Plaza Volunteer Program &nbsp;•&nbsp; Heroes Family Picnic 2026
        </div>
      </footer>
    </div>
  );
}
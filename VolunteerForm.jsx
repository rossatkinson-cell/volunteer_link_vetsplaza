import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Flag, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import AvailabilityPanel from '@/components/AvailabilityPanel';
import SponsorsSection from '@/components/SponsorsSection';
import { useSchedule } from '@/hooks/useSchedule';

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

export default function VolunteerForm() {
  const { schedule } = useSchedule();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [hasTruck, setHasTruck] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedShifts, setSelectedShifts] = useState([]);
  const [bookings, setBookings] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successId, setSuccessId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [expandedRole, setExpandedRole] = useState(null);

  useEffect(() => {
    base44.entities.VolunteerShift.list().then((allShifts) => {
      const counts = {};
      allShifts.forEach((s) => {
        const key = `${s.date}|${s.role}|${s.timeslot}`;
        counts[key] = (counts[key] || 0) + 1;
      });
      setBookings(counts);
    });
  }, []);

  const availableRoles = selectedDate && schedule[selectedDate] ? Object.keys(schedule[selectedDate]) : [];
  const availableTimes = selectedDate && selectedRole && schedule[selectedDate]?.[selectedRole] ?
  schedule[selectedDate][selectedRole].times :
  [];

  const isSlotFull = (date, role, time) => {
    const key = `${date}|${role}|${time}`;
    const limit = schedule[date]?.[role]?.limit || 1;
    return (bookings[key] || 0) >= limit;
  };

  const isShiftSelected = (date, role, time) =>
  selectedShifts.some((s) => s.date === date && s.role === role && s.time === time);

  const toggleShift = (date, role, time) => {
    if (isSlotFull(date, role, time) && !isShiftSelected(date, role, time)) return;
    setSelectedShifts((prev) => {
      const exists = prev.findIndex((s) => s.date === date && s.role === role && s.time === time);
      if (exists > -1) return prev.filter((_, i) => i !== exists);
      return [...prev, { date, role, time }];
    });
  };

  const needsTruck = selectedShifts.some((s) => s.role === "Storage Pick-up");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedShifts.length === 0) return;
    setIsSubmitting(true);
    setErrorMsg('');
    try {

      const fullSlots = selectedShifts.filter((s) => isSlotFull(s.date, s.role, s.time) && !isShiftSelected(s.date, s.role, s.time));
      if (fullSlots.length > 0) {
        setErrorMsg("Some slots just filled up:\n" + fullSlots.map((s) => `${s.role} on ${s.date} at ${s.time}`).join('\n'));
        setIsSubmitting(false);
        return;
      }

      // Use filter instead of listing all shifts — much faster
      const existingShifts = await base44.entities.VolunteerShift.filter({ email: email.trim() });
      const existingShift = existingShifts.find(
        (s) => s.last_name && s.last_name.trim().toLowerCase() === lastName.trim().toLowerCase()
      );
      const id = existingShift ? existingShift.volunteer_id : "VPNC-" + Math.floor(1000 + Math.random() * 9000);

      const allShiftData = selectedShifts.map((s) => ({
        volunteer_id: id,
        event: "Memorial Day Weekend 2026",
        first_name: firstName,
        last_name: lastName,
        email: email,
        phone: phone,
        has_truck: s.role === "Storage Pick-up" ? hasTruck : 'N/A',
        date: s.date,
        role: s.role,
        timeslot: s.time,
        hours: parseHours(s.time)
      }));

      // Create all shifts in parallel — wait for these (core data)
      await Promise.all(allShiftData.map((shiftData) => base44.entities.VolunteerShift.create(shiftData)));

      // Fire email + Google Sheets in background — do NOT await
      base44.functions.invoke('sendConfirmationEmail', {
        volunteer_id: id,
        first_name: firstName,
        last_name: lastName,
        email: email,
        phone: phone,
        has_truck: hasTruck || 'N/A',
        shifts: allShiftData,
        event: "Memorial Day Weekend 2026"
      }).catch((err) => console.error('Failed to send confirmation email:', err));

      allShiftData.forEach((shiftData) =>
      base44.functions.invoke('syncVolunteerToGoogleSheets', shiftData).
      catch((err) => console.error('Failed to sync to Google Sheet:', err))
      );

      // Show success immediately — email/sheets continue in background
      setSuccessId(id);
      setIsSubmitting(false);
    } catch (err) {
      console.error('Submission error:', err);
      setErrorMsg('Something went wrong during sign-up. Please try again.');
      setIsSubmitting(false);
    }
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
          <p className="text-center text-blue-200 mt-2">Memorial Day Weekend 2026 — Sign-Up Complete!</p>
        </div>
        <div className="max-w-xl mx-auto px-4 py-12 text-center">
          <div className="bg-white rounded-2xl shadow-md p-10 border border-slate-100">
            <p className="text-slate-500 mb-2 text-sm">Your Volunteer ID is:</p>
            <div className="text-4xl font-bold text-blue-900 mb-5">{successId}</div>
            <p className="text-slate-600 mb-6">
              A confirmation email has been sent to your inbox with your shifts and sign-in details.
            </p>
            <Link
              to={createPageUrl('VolunteerPortal') + `?id=${successId}`}
              className="inline-block bg-blue-900 hover:bg-blue-800 text-white font-semibold px-8 py-3 rounded-xl transition-colors mb-3 w-full text-center">
              
              View My Volunteer Portal
            </Link>
            <Link
              to={createPageUrl('Dashboard')}
              className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-8 py-3 rounded-xl transition-colors w-full text-center">
              
              View Full Volunteer Schedule
            </Link>
            <p className="text-sm text-slate-400 mt-6"><em>Your password for the portal is your last name (case sensitive).</em></p>
          </div>
        </div>
      </div>);

  }

  const roleDescriptions = {
    "Storage Pick-up": {
      icon: "🚛",
      short: "Help load equipment at Manhattan Storage and transport it to the Veterans Plaza.",
      detail: "You will meet at Manhattan Storage on Thursday morning to help load the event tent, tables, chairs, and supplies into vehicles. We especially need volunteers with pickup trucks for this role. This is a physical, hands-on task that takes about 1–2 hours."
    },
    "Info Booth Setup": {
      icon: "🏕️",
      short: "Help set up the event tent, tables, and chairs at the Veterans Plaza.",
      detail: "You will meet at the Veterans Plaza to unload materials as they arrive and help put everything together — assembling the tent, arranging tables, setting up chairs, and organizing supplies so the booth is ready for the weekend. This is a physical task that takes about 2 hours."
    },
    "Information Booth": {
      icon: "👋",
      short: "Greet visitors, answer questions, and hand out materials at the booth.",
      detail: "You will be the welcoming face of the event! Visitors — including veterans, family members, and community members — will come to the booth with questions. Your job is to greet them warmly, help them find what they need, and hand out informational materials. No special knowledge required — just a friendly attitude! Shifts are 2 hours long."
    },
    "Plaza Monitor Support": {
      icon: "🖥️",
      short: "Help visitors use the digital screens that display veterans' names.",
      detail: "The Veterans Plaza has digital monitors showing the names of honored and nominated veterans. Many visitors — especially older veterans and family members — may need help navigating these screens. You will stand nearby, offer assistance, and help them find their loved ones' names. Shifts are 1 hour long."
    },
    "Teardown & Return": {
      icon: "📦",
      short: "Help take down the booth and return equipment to Manhattan Storage.",
      detail: "At the end of the event on Monday, you will help carefully dismantle the tent, fold tables and chairs, and pack up all remaining materials. Everything will then be loaded into vehicles for return to Manhattan Storage. We especially need volunteers with pickup trucks. This is a physical task that takes about 2 hours."
    }
  };

  const roleOrder = ["Storage Pick-up", "Info Booth Setup", "Information Booth", "Plaza Monitor Support", "Teardown & Return"];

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
          <div className="inline-block bg-red-600 text-white font-extrabold text-2xl md:text-3xl px-8 py-3 rounded-2xl shadow-lg tracking-wide">
            Memorial Day Weekend 2026
          </div>
        </div>
        <p className="text-center text-blue-200 text-base mt-3">May 22–25, 2026 · Fort Collins, CO</p>
        <p className="text-center text-blue-300 text-sm mt-1">Volunteer Sign-Up</p>
        <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
          <Link to={createPageUrl('Home')} className="bg-white/15 hover:bg-white/25 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-1">
            <Home className="w-4 h-4" /> Home
          </Link>
          <Link to={createPageUrl('Dashboard')} className="bg-white/15 hover:bg-white/25 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            📋 View Full Schedule
          </Link>
          <Link to={createPageUrl('VolunteerPortal')} className="bg-white/15 hover:bg-white/25 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
            🔑 Manage My Reservation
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
          <p className="text-slate-600 text-base mb-4 ml-12">Not sure what each role involves? Click any role below to read a full description before you sign up.</p>
          <div className="space-y-3">
            {roleOrder.map((role) => {
                const info = roleDescriptions[role];
                const isOpen = expandedRole === role;
                return (
                  <div key={role} className="bg-white border-2 border-slate-200 rounded-2xl overflow-hidden">
                  <button
                      type="button"
                      onClick={() => setExpandedRole(isOpen ? null : role)}
                      className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 transition-colors">
                      
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{info.icon}</span>
                      <div>
                        <div className="text-lg font-bold text-slate-800">{role}</div>
                        <div className="text-sm text-slate-500 mt-0.5">{info.short}</div>
                      </div>
                    </div>
                    <span className="text-2xl text-slate-400 ml-4">{isOpen ? '▲' : '▼'}</span>
                  </button>
                  {isOpen &&
                    <div className="px-5 pb-5 pt-1 border-t border-slate-100 bg-blue-50">
                      <p className="text-base text-slate-700 leading-relaxed">{info.detail}</p>
                    </div>
                    }
                </div>);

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
                  <input required value={firstName} onChange={(e) => setFirstName(e.target.value)}
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-base font-semibold text-slate-700 mb-2">Last Name</label>
                  <input required value={lastName} onChange={(e) => setLastName(e.target.value)}
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-base font-semibold text-slate-700 mb-2">Email Address</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-base font-semibold text-slate-700 mb-2">Phone Number</label>
                <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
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
            <p className="text-base text-slate-500 mb-2 ml-12">You can sign up for more than one shift — even on different days!</p>
            <p className="text-base text-slate-400 mb-5 ml-12 text-sm">Step 1: Pick a day → Step 2: Pick a role → Step 3: Click the time(s) you want. Green = selected.</p>

            <div className="space-y-5">
              {/* Day picker buttons */}
              <div>
                <label className="block text-base font-semibold text-slate-700 mb-2">Which day would you like to volunteer?</label>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(schedule).map((d) =>
                    <button
                      key={d}
                      type="button"
                      onClick={() => {setSelectedDate(d);setSelectedRole('');}}
                      className={`px-4 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all
                        ${selectedDate === d ?
                      'bg-emerald-600 text-white border-emerald-600 shadow-md' :
                      'bg-white border-slate-300 text-slate-700 hover:border-emerald-400 hover:bg-emerald-50'}`}>
                      
                      {selectedDate === d && <span className="mr-1.5">✓</span>}{d}
                    </button>
                    )}
                </div>
              </div>

              {/* Role picker buttons */}
              {selectedDate &&
                <div>
                  <label className="block text-base font-semibold text-slate-700 mb-2">Which role would you like to fill?</label>
                  <div className="flex flex-wrap gap-2">
                    {availableRoles.map((r) =>
                    <button
                      key={r}
                      type="button"
                      onClick={() => setSelectedRole(r)}
                      className={`px-4 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all
                          ${selectedRole === r ?
                      'bg-emerald-600 text-white border-emerald-600 shadow-md' :
                      'bg-white border-slate-300 text-slate-700 hover:border-emerald-400 hover:bg-emerald-50'}`}>
                      
                        {selectedRole === r && <span className="mr-1.5">✓</span>}{r}
                      </button>
                    )}
                  </div>
                </div>
                }

              {/* Time picker buttons */}
              {availableTimes.length > 0 &&
                <div>
                  <div className="mb-3">
                    <label className="block text-base font-semibold text-slate-700">Select your time slot(s):</label>
                    <p className="text-sm text-slate-500 mt-0.5">✅ Check as many times as you'd like — then switch to another day or role to add more!</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {availableTimes.map((time) => {
                      const full = isSlotFull(selectedDate, selectedRole, time);
                      const selected = isShiftSelected(selectedDate, selectedRole, time);
                      return (
                        <button
                          key={time}
                          type="button"
                          disabled={full && !selected}
                          onClick={() => toggleShift(selectedDate, selectedRole, time)}
                          className={`px-4 py-3 rounded-xl border-2 text-base transition-all font-semibold text-left flex items-center gap-3
                            ${selected ?
                          'bg-emerald-600 text-white border-emerald-600 shadow-md' :
                          full ?
                          'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed' :
                          'bg-white border-slate-300 hover:border-emerald-400 hover:bg-emerald-50 text-slate-700'}`}>
                          
                          <span className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all
                            ${selected ? 'bg-white border-white' : full ? 'border-slate-300 bg-slate-100' : 'border-slate-400 bg-white'}`}>
                            {selected && <span className="text-emerald-600 text-xs font-bold">✓</span>}
                          </span>
                          <span className="flex-1">
                            {time}
                            {full && !selected && <span className="block text-xs font-normal mt-0.5 text-slate-400">This slot is full</span>}
                          </span>
                        </button>);

                    })}
                  </div>
                </div>
                }
            </div>
          </div>

          {/* Selected shifts summary */}
          {selectedShifts.length > 0 &&
            <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-5">
              <h3 className="text-lg font-bold text-emerald-800 mb-3">✅ Your Selected Shifts:</h3>
              <ul className="space-y-2">
                {selectedShifts.map((s, i) =>
                <li key={i} className="flex items-start gap-2 text-base text-emerald-800">
                    <span className="mt-0.5">•</span>
                    <span><strong>{s.date}</strong> — {s.role} &nbsp;({s.time})</span>
                  </li>
                )}
              </ul>
            </div>
            }

          {/* Truck question */}
          {needsTruck &&
            <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5">
              <p className="text-base font-bold text-amber-900 mb-1">🚛 One quick question:</p>
              <label className="block text-base text-amber-800 mb-3">
                You signed up for a transport role. Do you have a pickup truck that could be used to haul equipment?
              </label>
              <select required value={hasTruck} onChange={(e) => setHasTruck(e.target.value)}
              className="w-full border-2 border-amber-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white">
                <option value="" disabled>— Select an answer —</option>
                <option value="Yes">Yes, I have a pickup truck</option>
                <option value="No">No, I do not have a truck</option>
              </select>
            </div>
            }

          {errorMsg &&
            <div className="text-red-700 text-base font-medium bg-red-50 border-2 border-red-300 rounded-xl p-4 whitespace-pre-line">
              {errorMsg}
            </div>
            }

          <button
              type="submit"
              disabled={selectedShifts.length === 0 || isSubmitting}
              className="w-full bg-blue-900 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-5 rounded-2xl transition-colors text-xl overflow-hidden relative">
              
            {isSubmitting &&
              <span className="absolute inset-0 overflow-hidden rounded-2xl">
                <span className="absolute inset-y-0 left-0 bg-white/20 animate-[loading_1.5s_ease-in-out_infinite]" style={{ width: '40%', animation: 'shimmer 1.5s ease-in-out infinite' }} />
              </span>
              }
            <span className="relative">
              {isSubmitting ? '⏳ Submitting your sign-up — Thank you for your patience. More shifts take more time...' : '✔ Complete My Sign-Up'}
            </span>
          </button>
          {isSubmitting &&
            <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
              <div className="h-2.5 bg-blue-600 rounded-full animate-[progress_1.5s_ease-in-out_infinite]" style={{
                animation: 'indeterminate 1.5s ease-in-out infinite',
                width: '40%',
                transformOrigin: 'left'
              }} />
            </div>
            }

          {selectedShifts.length === 0 &&
            <p className="text-center text-slate-400 text-sm">Please select at least one shift above to continue.</p>
            }
        </form>
        </div>

        {/* Right: Availability Panel */}
        <div className="lg:w-80 xl:w-96 shrink-0 lg:sticky lg:top-6">
          <div className="bg-slate-50 rounded-2xl border-2 border-slate-200 p-4">
            <h3 className="text-base font-bold text-slate-800 mb-3">📅 Current Availability</h3>
            <AvailabilityPanel bookings={bookings} />
          </div>
        </div>

      </div>

      <div className="max-w-6xl mx-auto px-4 pb-10">
        <SponsorsSection />
      </div>

      <footer className="border-t border-slate-200 bg-white mt-4">
        <div className="max-w-4xl mx-auto px-4 py-6 text-center text-base text-slate-500">
          Veterans Plaza Volunteer Program &nbsp;•&nbsp; Memorial Day Weekend 2026
        </div>
      </footer>

      <style>{`
        @keyframes indeterminate {
          0% { transform: translateX(-100%) scaleX(1); }
          50% { transform: translateX(150%) scaleX(1.5); }
          100% { transform: translateX(300%) scaleX(1); }
        }
      `}</style>
    </div>);

}
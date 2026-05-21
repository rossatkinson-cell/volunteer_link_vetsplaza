import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { X, Save } from 'lucide-react';

const DEFAULT_SCHEDULE = {
  "Thursday, May 21": { "Storage Pick-up": ["8:00 AM"], "Info Booth Setup": ["8:00 AM - 10:00 AM"], "Information Booth": ["10:00 AM - 12:00 PM", "12:00 PM - 2:00 PM", "2:00 PM - 4:00 PM", "4:00 PM - 6:00 PM"] },
  "Friday, May 22": { "Information Booth": ["8:00 AM - 10:00 AM", "10:00 AM - 12:00 PM", "12:00 PM - 2:00 PM", "2:00 PM - 4:00 PM", "4:00 PM - 6:00 PM"] },
  "Saturday, May 23": { "Information Booth": ["8:00 AM - 10:00 AM", "10:00 AM - 12:00 PM", "12:00 PM - 2:00 PM", "2:00 PM - 4:00 PM", "4:00 PM - 6:00 PM"] },
  "Sunday, May 24": { "Information Booth": ["8:00 AM - 10:00 AM", "10:00 AM - 12:00 PM", "12:00 PM - 2:00 PM", "2:00 PM - 4:00 PM", "4:00 PM - 6:00 PM"], "Plaza Monitor Support": ["8:00 AM - 9:00 AM", "9:00 AM - 10:00 AM", "10:00 AM - 11:00 AM", "11:00 AM - 12:00 PM", "12:00 PM - 1:00 PM", "1:00 PM - 2:00 PM", "2:00 PM - 3:00 PM", "3:00 PM - 4:00 PM", "4:00 PM - 5:00 PM", "5:00 PM - 6:00 PM"] },
  "Monday, May 25": { "Information Booth": ["8:00 AM - 10:00 AM", "10:00 AM - 12:00 PM", "12:00 PM - 2:00 PM"], "Teardown & Return": ["2:00 PM"] }
};

function parseHours(timeslot) {
  if (!timeslot.includes(' - ')) return 1;
  const [start, end] = timeslot.split(' - ');
  const toMin = (t) => { const [time, p] = t.split(' '); let [h, m] = time.split(':').map(Number); if (p === 'PM' && h !== 12) h += 12; if (p === 'AM' && h === 12) h = 0; return h * 60 + m; };
  return (toMin(end) - toMin(start)) / 60;
}

export default function AddVolunteerModal({ schedule = DEFAULT_SCHEDULE, onSave, onClose }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [hasTruck, setHasTruck] = useState('N/A');
  const [date, setDate] = useState('');
  const [role, setRole] = useState('');
  const [timeslot, setTimeslot] = useState('');
  const [saving, setSaving] = useState(false);

  const availableRoles = date && schedule[date] ? Object.keys(schedule[date]) : [];
  const availableTimes = date && role && schedule[date]?.[role] ? (Array.isArray(schedule[date][role]) ? schedule[date][role] : schedule[date][role].times || []) : [];

  const handleSave = async () => {
    setSaving(true);
    // Reuse ID if same email+last name exists
    const allShifts = await base44.entities.VolunteerShift.list();
    const existing = allShifts.find(s => s.email?.trim().toLowerCase() === email.trim().toLowerCase() && s.last_name?.trim().toLowerCase() === lastName.trim().toLowerCase());
    const id = existing ? existing.volunteer_id : 'VPNC-' + Math.floor(1000 + Math.random() * 9000);

    await base44.entities.VolunteerShift.create({
      volunteer_id: id,
      event: 'Memorial Day Weekend 2026',
      first_name: firstName,
      last_name: lastName,
      email,
      phone,
      has_truck: hasTruck,
      date,
      role,
      timeslot,
      hours: parseHours(timeslot),
    });
    onSave();
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-800">Add New Volunteer</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400 hover:text-slate-700" /></button>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">First Name</label>
              <input value={firstName} onChange={e => setFirstName(e.target.value)} className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
            <div><label className="block text-xs font-semibold text-slate-600 mb-1">Last Name</label>
              <input value={lastName} onChange={e => setLastName(e.target.value)} className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
          </div>
          <div><label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
          <div><label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
            <input value={phone} onChange={e => setPhone(e.target.value)} className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
          <div><label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
            <select value={date} onChange={e => { setDate(e.target.value); setRole(''); setTimeslot(''); }} className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">— Select date —</option>
              {Object.keys(schedule).map(d => <option key={d} value={d}>{d}</option>)}
            </select></div>
          <div><label className="block text-xs font-semibold text-slate-600 mb-1">Role</label>
            <select value={role} onChange={e => { setRole(e.target.value); setTimeslot(''); }} disabled={!date} className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50">
              <option value="">— Select role —</option>
              {availableRoles.map(r => <option key={r} value={r}>{r}</option>)}
            </select></div>
          <div><label className="block text-xs font-semibold text-slate-600 mb-1">Time Slot</label>
            <select value={timeslot} onChange={e => setTimeslot(e.target.value)} disabled={!role} className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50">
              <option value="">— Select time —</option>
              {availableTimes.map(t => <option key={t} value={t}>{t}</option>)}
            </select></div>
          <div><label className="block text-xs font-semibold text-slate-600 mb-1">Has Truck?</label>
            <select value={hasTruck} onChange={e => setHasTruck(e.target.value)} className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="N/A">N/A</option><option value="Yes">Yes</option><option value="No">No</option>
            </select></div>
        </div>
        <div className="flex gap-2 mt-5">
          <button onClick={handleSave} disabled={saving || !firstName || !lastName || !date || !role || !timeslot}
            className="flex-1 bg-blue-900 hover:bg-blue-800 disabled:bg-slate-300 text-white font-bold py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2">
            <Save className="w-4 h-4" />{saving ? 'Saving...' : 'Add Volunteer'}
          </button>
          <button onClick={onClose} className="flex-1 border border-slate-300 text-slate-600 font-medium py-2.5 rounded-xl text-sm hover:bg-slate-50 transition-colors">Cancel</button>
        </div>
      </div>
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Mail, Phone, LogOut, Users, Home, Plus, X, Save, AlertTriangle, Settings, ClipboardList, Download, UserPlus, Trash2, Upload, BarChart3, List, LayoutGrid, FileText } from 'lucide-react';
import { exportSchedulePDF } from '@/utils/exportSchedulePDF';
import { useSchedule, DEFAULT_SCHEDULE } from '@/hooks/useSchedule';
import AddVolunteerModal from '@/components/admin/AddVolunteerModal';
import EmailPanel from '@/components/admin/EmailPanel';
import StaffingOverview from '@/components/admin/StaffingOverview';
import EmailTracker from '@/components/admin/EmailTracker';
import RegistrationsGrid from '@/components/admin/RegistrationsGrid';
import AnalyticsDashboard from '@/components/admin/AnalyticsDashboard';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const ADMIN_USER = 'VeteransPlaza';
const ADMIN_PASS = 'HonorVets';
const CLEAR_PASS = 'HonorVets';



const roleColors = {
  "Storage Pick-up": "bg-amber-100 border-amber-300 text-amber-900",
  "Info Booth Setup": "bg-emerald-100 border-emerald-300 text-emerald-900",
  "Information Booth": "bg-blue-100 border-blue-300 text-blue-900",
  "Plaza Monitor Support": "bg-purple-100 border-purple-300 text-purple-900",
  "Teardown & Return": "bg-rose-100 border-rose-300 text-rose-900"
};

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

// ── Edit Shift Modal ──────────────────────────────────────────────
function EditShiftModal({ shift, schedule, onSave, onClose }) {
  const [firstName, setFirstName] = useState(shift.first_name || '');
  const [lastName, setLastName] = useState(shift.last_name || '');
  const [email, setEmail] = useState(shift.email || '');
  const [phone, setPhone] = useState(shift.phone || '');
  const [hasTruck, setHasTruck] = useState(shift.has_truck || 'N/A');
  const [date, setDate] = useState(shift.date || '');
  const [role, setRole] = useState(shift.role || '');
  const [timeslot, setTimeslot] = useState(shift.timeslot || '');
  const [saving, setSaving] = useState(false);

  const availableRoles = date && schedule[date] ? Object.keys(schedule[date]) : [];
  const availableTimes = date && role && schedule[date]?.[role] ? schedule[date][role].times : [];

  const handleSave = async () => {
    setSaving(true);
    await base44.entities.VolunteerShift.update(shift.id, {
      first_name: firstName, last_name: lastName, email, phone,
      has_truck: hasTruck, date, role, timeslot
    });
    onSave();
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-800">Edit Registration</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400 hover:text-slate-700" /></button>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">First Name</label>
              <input value={firstName} onChange={e => setFirstName(e.target.value)}
                className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Last Name</label>
              <input value={lastName} onChange={e => setLastName(e.target.value)}
                className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
            <input value={phone} onChange={e => setPhone(e.target.value)}
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
            <select value={date} onChange={e => { setDate(e.target.value); setRole(''); setTimeslot(''); }}
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">— Select date —</option>
              {Object.keys(schedule).map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Role</label>
            <select value={role} onChange={e => { setRole(e.target.value); setTimeslot(''); }}
              disabled={!date}
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50">
              <option value="">— Select role —</option>
              {availableRoles.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Time Slot</label>
            <select value={timeslot} onChange={e => setTimeslot(e.target.value)}
              disabled={!role}
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50">
              <option value="">— Select time —</option>
              {availableTimes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Has Truck?</label>
            <select value={hasTruck} onChange={e => setHasTruck(e.target.value)}
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="N/A">N/A</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>
        </div>
        <div className="flex gap-2 mt-5">
          <button onClick={handleSave} disabled={saving || !date || !role || !timeslot}
            className="flex-1 bg-blue-900 hover:bg-blue-800 disabled:bg-slate-300 text-white font-bold py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2">
            <Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button onClick={onClose} className="flex-1 border border-slate-300 text-slate-600 font-medium py-2.5 rounded-xl text-sm hover:bg-slate-50 transition-colors">Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ── Registrations Tab ─────────────────────────────────────────────
function exportCSV(allShifts) {
  const headers = ['volunteer_id', 'first_name', 'last_name', 'email', 'phone', 'has_truck', 'date', 'role', 'timeslot', 'hours', 'event'];
  const rows = allShifts.map(s => headers.map(h => `"${(s[h] ?? '').toString().replace(/"/g, '""')}"`).join(','));
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'volunteer_registrations.csv'; a.click();
  URL.revokeObjectURL(url);
}

function VolunteerListView({ allShifts, onRefresh }) {
  const byVolunteer = {};
  allShifts.forEach(s => {
    if (!byVolunteer[s.volunteer_id]) byVolunteer[s.volunteer_id] = { info: s, shifts: [] };
    byVolunteer[s.volunteer_id].shifts.push(s);
  });

  const handleDelete = async (shiftId) => {
    await base44.entities.VolunteerShift.delete(shiftId);
    onRefresh();
  };

  const handleCheckIn = async (shift) => {
    await base44.entities.VolunteerShift.update(shift.id, { checked_in: !shift.checked_in });
    onRefresh();
  };

  if (allShifts.length === 0) {
    return <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">No registrations found.</div>;
  }

  return (
    <div className="space-y-3">
      {Object.values(byVolunteer).map(({ info, shifts }) => (
        <div key={info.volunteer_id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3 bg-slate-50 border-b border-slate-200">
            <div>
              <span className="font-bold text-slate-800">{info.first_name} {info.last_name}</span>
              <span className="ml-3 font-mono text-xs text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-lg">{info.volunteer_id}</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-500">
              {info.email && <span>{info.email}</span>}
              {info.phone && <span>{info.phone}</span>}
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {shifts.map(s => (
              <div key={s.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-sm font-medium text-slate-700">{s.date}</span>
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-semibold">{s.role}</span>
                  <span className="text-xs text-slate-500">{s.timeslot}</span>
                  {s.hours && <span className="text-xs text-slate-400">{s.hours}h</span>}
                  {s.checked_in && <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-semibold">✓ Checked In</span>}
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => handleCheckIn(s)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${s.checked_in ? 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100' : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'}`}>
                    {s.checked_in ? 'Undo Check-in' : 'Check In'}
                  </button>
                  <button onClick={() => handleDelete(s.id)}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition-colors">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function RegistrationsTab({ allShifts, schedule, onRefresh }) {
  const [editingShift, setEditingShift] = useState(null);
  const [clearPasswordInput, setClearPasswordInput] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearError, setClearError] = useState('');
  const [clearing, setClearing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewMode, setViewMode] = useState('list');

  const handleClearAll = async () => {
    if (clearPasswordInput !== CLEAR_PASS) {
      setClearError('Incorrect password.');
      return;
    }
    setClearing(true);
    for (const s of allShifts) {
      await base44.entities.VolunteerShift.delete(s.id);
    }
    setClearing(false);
    setShowClearConfirm(false);
    setClearPasswordInput('');
    setClearError('');
    onRefresh();
  };

  const filtered = allShifts.filter(s => {
    const term = searchTerm.toLowerCase();
    return !term || s.volunteer_id?.toLowerCase().includes(term) ||
      s.first_name?.toLowerCase().includes(term) ||
      s.last_name?.toLowerCase().includes(term) ||
      s.email?.toLowerCase().includes(term);
  });

  // Group by volunteer_id
  const byVolunteer = {};
  filtered.forEach(s => {
    if (!byVolunteer[s.volunteer_id]) byVolunteer[s.volunteer_id] = [];
    byVolunteer[s.volunteer_id].push(s);
  });

  const totalVolunteers = new Set(allShifts.map(s => s.volunteer_id)).size;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
        <div className="flex gap-4">
          <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 text-center shadow-sm">
            <div className="text-2xl font-bold text-blue-900">{totalVolunteers}</div>
            <div className="text-xs text-slate-500">Volunteers</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 text-center shadow-sm">
            <div className="text-2xl font-bold text-emerald-700">{allShifts.length}</div>
            <div className="text-xs text-slate-500">Shifts Booked</div>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <input
            placeholder="Search by name, ID, or email..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
          />
          <div className="flex border-2 border-slate-200 rounded-xl overflow-hidden">
            <button onClick={() => setViewMode('list')}
              className={`flex items-center gap-1 px-3 py-2 text-sm font-medium transition-colors ${viewMode === 'list' ? 'bg-blue-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
              <List className="w-4 h-4" /> List
            </button>
            <button onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1 px-3 py-2 text-sm font-medium transition-colors ${viewMode === 'grid' ? 'bg-blue-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
              <LayoutGrid className="w-4 h-4" /> Schedule
            </button>
          </div>
          <button onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors">
            <UserPlus className="w-4 h-4" /> Add Volunteer
          </button>
          <button onClick={() => exportCSV(allShifts)}
            className="flex items-center gap-2 bg-slate-700 hover:bg-slate-800 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button onClick={() => exportSchedulePDF(schedule, allShifts, 'Memorial Day Weekend 2026')}
            className="flex items-center gap-2 bg-red-700 hover:bg-red-800 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors">
            <FileText className="w-4 h-4" /> Export PDF
          </button>
          <button onClick={() => setShowClearConfirm(true)}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors">
            <Trash2 className="w-4 h-4" /> Clear All
          </button>
        </div>
      </div>

      {/* Clear All Confirm */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <h3 className="text-lg font-bold text-slate-800">Clear All Registrations?</h3>
            </div>
            <p className="text-sm text-slate-500 mb-4">This will permanently delete ALL {allShifts.length} shift records. Enter the clear password to confirm.</p>
            <input type="password" placeholder="Clear password" value={clearPasswordInput}
              onChange={e => { setClearPasswordInput(e.target.value); setClearError(''); }}
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-red-500" />
            {clearError && <p className="text-red-600 text-sm mb-2">{clearError}</p>}
            <div className="flex gap-2">
              <button onClick={handleClearAll} disabled={clearing}
                className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white font-bold py-2.5 rounded-xl text-sm transition-colors">
                {clearing ? 'Clearing...' : 'Yes, Clear All'}
              </button>
              <button onClick={() => { setShowClearConfirm(false); setClearPasswordInput(''); setClearError(''); }}
                className="flex-1 border border-slate-300 text-slate-600 font-medium py-2.5 rounded-xl text-sm hover:bg-slate-50 transition-colors">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {editingShift && (
        <EditShiftModal shift={editingShift} schedule={schedule}
          onSave={() => { setEditingShift(null); onRefresh(); }}
          onClose={() => setEditingShift(null)} />
      )}

      {showAddModal && (
        <AddVolunteerModal schedule={schedule}
          onSave={() => { setShowAddModal(false); onRefresh(); }}
          onClose={() => setShowAddModal(false)} />
      )}

      <EmailPanel allShifts={allShifts} />

      {viewMode === 'list' ? (
        <VolunteerListView allShifts={filtered} onRefresh={onRefresh} />
      ) : (
        <RegistrationsGrid
          schedule={schedule}
          allShifts={filtered}
          onEdit={setEditingShift}
          onRefresh={onRefresh}
        />
      )}
    </div>
  );
}

// ── Schedule Config Tab ───────────────────────────────────────────
function ScheduleConfigTab({ schedule, onScheduleChange }) {
  const [localSchedule, setLocalSchedule] = useState(() => JSON.parse(JSON.stringify(schedule)));
  const [saved, setSaved] = useState(false);

  // New role/time/day inputs
  const [newRoleDay, setNewRoleDay] = useState('');
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleLimit, setNewRoleLimit] = useState(1);
  const [newTimeDay, setNewTimeDay] = useState('');
  const [newTimeRole, setNewTimeRole] = useState('');
  const [newTimeValue, setNewTimeValue] = useState('');
  const [newDay, setNewDay] = useState('');

  const updateLimit = (day, role, val) => {
    setLocalSchedule(prev => {
      const s = JSON.parse(JSON.stringify(prev));
      s[day][role].limit = Math.max(1, parseInt(val) || 1);
      return s;
    });
  };

  const removeTime = (day, role, time) => {
    setLocalSchedule(prev => {
      const s = JSON.parse(JSON.stringify(prev));
      s[day][role].times = s[day][role].times.filter(t => t !== time);
      return s;
    });
  };

  const addTime = () => {
    if (!newTimeDay || !newTimeRole || !newTimeValue.trim()) return;
    setLocalSchedule(prev => {
      const s = JSON.parse(JSON.stringify(prev));
      if (!s[newTimeDay][newTimeRole].times.includes(newTimeValue.trim())) {
        s[newTimeDay][newTimeRole].times.push(newTimeValue.trim());
      }
      return s;
    });
    setNewTimeValue('');
  };

  const addRole = () => {
    if (!newRoleDay || !newRoleName.trim()) return;
    setLocalSchedule(prev => {
      const s = JSON.parse(JSON.stringify(prev));
      if (!s[newRoleDay][newRoleName.trim()]) {
        s[newRoleDay][newRoleName.trim()] = { times: [], limit: newRoleLimit };
      }
      return s;
    });
    setNewRoleName('');
    setNewRoleLimit(1);
  };

  const removeRole = (day, role) => {
    setLocalSchedule(prev => {
      const s = JSON.parse(JSON.stringify(prev));
      delete s[day][role];
      return s;
    });
  };

  const addDay = () => {
    if (!newDay.trim()) return;
    setLocalSchedule(prev => {
      const s = JSON.parse(JSON.stringify(prev));
      if (!s[newDay.trim()]) s[newDay.trim()] = {};
      return s;
    });
    setNewDay('');
  };

  const saveChanges = async () => {
    await onScheduleChange(localSchedule);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">Modify time slots, slot limits, and roles. Changes affect the schedule displayed on the sign-up form.</p>
        <button onClick={saveChanges}
          className={`flex items-center gap-2 font-bold px-5 py-2.5 rounded-xl text-sm transition-colors ${saved ? 'bg-emerald-500 text-white' : 'bg-blue-900 hover:bg-blue-800 text-white'}`}>
          <Save className="w-4 h-4" />{saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      {/* Add new day */}
      <div className="bg-white rounded-2xl border-2 border-slate-200 p-4">
        <h4 className="font-bold text-slate-700 mb-3 text-sm uppercase tracking-wide">Add a New Day</h4>
        <div className="flex gap-2">
          <input placeholder="e.g. Tuesday, May 26" value={newDay} onChange={e => setNewDay(e.target.value)}
            className="flex-1 border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button onClick={addDay} className="bg-blue-900 hover:bg-blue-800 text-white font-bold px-4 py-2 rounded-xl text-sm transition-colors flex items-center gap-1">
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
      </div>

      {/* Per-day config */}
      {Object.entries(localSchedule).map(([day, roles]) => (
        <div key={day} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-blue-950 text-white px-5 py-3">
            <h3 className="font-bold">{day}</h3>
          </div>
          <div className="p-4 space-y-4">
            {Object.entries(roles).map(([role, { times, limit }]) => (
              <div key={role} className="border border-slate-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${roleColors[role] || 'bg-slate-100 border-slate-300 text-slate-800'}`}>{role}</span>
                  <div className="flex items-center gap-3">
                    <label className="text-xs text-slate-500 font-medium">Max per slot:</label>
                    <input type="number" min={1} value={limit}
                      onChange={e => updateLimit(day, role, e.target.value)}
                      className="w-16 border-2 border-slate-200 rounded-lg px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <button onClick={() => removeRole(day, role)}
                      className="text-xs text-red-600 hover:text-red-800 border border-red-200 bg-red-50 hover:bg-red-100 px-2 py-1 rounded-lg transition-colors flex items-center gap-1">
                      <X className="w-3 h-3" /> Remove Role
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mb-2">
                  {times.map(t => (
                    <span key={t} className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-700">
                      {t}
                      <button onClick={() => removeTime(day, role, t)} className="text-slate-400 hover:text-red-600 ml-1">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            ))}

            {/* Add role to day */}
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-3">
              <p className="text-xs font-semibold text-slate-500 mb-2">Add New Role to {day}</p>
              <div className="flex flex-wrap gap-2">
                <input placeholder="Role name" value={newRoleDay === day ? newRoleName : ''}
                  onFocus={() => setNewRoleDay(day)}
                  onChange={e => { setNewRoleDay(day); setNewRoleName(e.target.value); }}
                  className="flex-1 min-w-32 border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <input type="number" min={1} placeholder="Limit" value={newRoleDay === day ? newRoleLimit : 1}
                  onFocus={() => setNewRoleDay(day)}
                  onChange={e => { setNewRoleDay(day); setNewRoleLimit(parseInt(e.target.value) || 1); }}
                  className="w-20 border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <button onClick={() => { if (newRoleDay === day) addRole(); }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors flex items-center gap-1">
                  <Plus className="w-4 h-4" /> Add Role
                </button>
              </div>
            </div>

            {/* Add time slot to a role */}
            {Object.keys(roles).length > 0 && (
              <div className="border-2 border-dashed border-blue-100 rounded-xl p-3">
                <p className="text-xs font-semibold text-slate-500 mb-2">Add Time Slot to a Role in {day}</p>
                <div className="flex flex-wrap gap-2">
                  <select value={newTimeDay === day ? newTimeRole : ''}
                    onFocus={() => setNewTimeDay(day)}
                    onChange={e => { setNewTimeDay(day); setNewTimeRole(e.target.value); }}
                    className="border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">— Select role —</option>
                    {Object.keys(roles).map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <input placeholder="e.g. 9:00 AM - 11:00 AM"
                    value={newTimeDay === day ? newTimeValue : ''}
                    onFocus={() => setNewTimeDay(day)}
                    onChange={e => { setNewTimeDay(day); setNewTimeValue(e.target.value); }}
                    className="flex-1 min-w-40 border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <button onClick={() => { if (newTimeDay === day) addTime(); }}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors flex items-center gap-1">
                    <Plus className="w-4 h-4" /> Add Time
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Main Admin Dashboard ──────────────────────────────────────────
export default function AdminDashboard() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('adminAuth') === 'true');
  const [allShifts, setAllShifts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('analytics');
  const { schedule, loading: scheduleLoading, saveSchedule } = useSchedule();

  const handleLogin = () => {
    localStorage.setItem('adminAuth', 'true');
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    setIsLoggedIn(false);
  };

  const handleBackupSettings = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      schedule: DEFAULT_SCHEDULE,
      description: 'Schedule configuration backup - restore if needed after testing'
    };
    const dataStr = JSON.stringify(backup, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `volunteer-schedule-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleRestoreSettings = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const backup = JSON.parse(e.target?.result);
        if (backup.schedule) {
          alert('✅ Backup file loaded. You can now use these settings to restore the schedule configuration.');
          console.log('Backup data:', backup);
        }
      } catch (error) {
        alert('❌ Invalid backup file');
      }
    };
    reader.readAsText(file);
  };

  const handleClearTestData = async () => {
    if (!confirm('⚠️ Clear all test volunteer data? This will delete all registrations. Make sure you have backed up first!')) {
      return;
    }
    try {
      const shifts = await base44.entities.VolunteerShift.list();
      for (const shift of shifts) {
        await base44.entities.VolunteerShift.delete(shift.id);
      }
      alert('✅ All test data cleared');
      window.location.reload();
    } catch (error) {
      alert('❌ Error clearing data');
    }
  };

  const fetchShifts = () => {
    setLoading(true);
    base44.entities.VolunteerShift.list().then(data => {
      setAllShifts(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    if (isLoggedIn) fetchShifts();
  }, [isLoggedIn]);

  if (!isLoggedIn) return <LoginScreen onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white">
        <div className="max-w-6xl mx-auto px-4 py-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699a645257284733dfa8992c/d32011a4d_VPNC_Logo_F.png" alt="VPNC Logo" className="w-10 h-10 drop-shadow-md" />
              <h1 className="text-2xl md:text-3xl font-bold">Veterans Plaza — Admin</h1>
            </div>
            <p className="text-blue-200 mt-1 text-sm">Memorial Day Weekend 2026 · Staff View</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Link to={createPageUrl('AdminHome')} className="flex items-center gap-2 text-blue-300 hover:text-white text-sm border border-blue-700 hover:border-white rounded-lg px-3 py-2 transition-colors">
              ← Admin Home
            </Link>
            <Link to={createPageUrl('Home')} className="flex items-center gap-2 text-blue-300 hover:text-white text-sm border border-blue-700 hover:border-white rounded-lg px-3 py-2 transition-colors">
              <Home className="w-4 h-4" /> Home
            </Link>
            <button onClick={handleBackupSettings} className="flex items-center gap-2 text-yellow-300 hover:text-white text-sm border border-yellow-700 hover:border-white rounded-lg px-3 py-2 transition-colors">
              <Download className="w-4 h-4" /> Backup Settings
            </button>
            <label className="flex items-center gap-2 text-green-300 hover:text-white text-sm border border-green-700 hover:border-white rounded-lg px-3 py-2 transition-colors cursor-pointer">
              <Upload className="w-4 h-4" /> Restore
              <input type="file" accept=".json" onChange={handleRestoreSettings} hidden />
            </label>
            <button onClick={handleClearTestData} className="flex items-center gap-2 text-red-300 hover:text-white text-sm border border-red-700 hover:border-white rounded-lg px-3 py-2 transition-colors">
              🗑️ Clear Test Data
            </button>
            <button onClick={handleLogout} className="flex items-center gap-2 text-blue-300 hover:text-white text-sm border border-blue-700 hover:border-white rounded-lg px-3 py-2 transition-colors">
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-6xl mx-auto px-4 pt-6">
        <div className="flex gap-2 border-b border-slate-200 mb-6 overflow-x-auto">
          <button onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'analytics' ? 'border-blue-800 text-blue-900' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <BarChart3 className="w-4 h-4" /> Analytics
          </button>
          <button onClick={() => setActiveTab('registrations')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'registrations' ? 'border-blue-800 text-blue-900' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <ClipboardList className="w-4 h-4" /> Registrations
          </button>
          <button onClick={() => setActiveTab('emails')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'emails' ? 'border-blue-800 text-blue-900' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <Mail className="w-4 h-4" /> Email Tracker
          </button>
          <button onClick={() => setActiveTab('schedule')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'schedule' ? 'border-blue-800 text-blue-900' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <Settings className="w-4 h-4" /> Schedule Config
          </button>

        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-400 text-lg">Loading volunteer data...</div>
        ) : (
          <>
            {activeTab === 'analytics' && (
              <AnalyticsDashboard allShifts={allShifts} />
            )}
            {activeTab === 'registrations' && (
              <RegistrationsTab allShifts={allShifts} schedule={schedule} onRefresh={fetchShifts} />
            )}
            {activeTab === 'emails' && (
              <EmailTracker allShifts={allShifts} />
            )}
            {activeTab === 'schedule' && (
              <ScheduleConfigTab schedule={schedule} onScheduleChange={saveSchedule} />
            )}

          </>
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-6xl mx-auto px-4 py-5 text-center text-sm text-slate-400">
          Veterans Plaza Admin Panel · Staff Only
        </div>
      </footer>
    </div>
  );
}
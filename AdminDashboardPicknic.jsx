import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Mail, LogOut, Users, Home, X, AlertTriangle, ClipboardList, Download, Trash2, BarChart3, List, LayoutGrid, FileText } from 'lucide-react';
import { exportSchedulePDF } from '@/utils/exportSchedulePDF';
import EmailPanel from '@/components/admin/EmailPanel';
import EmailTracker from '@/components/admin/EmailTracker';
import RegistrationsGrid from '@/components/admin/RegistrationsGrid';
import AnalyticsDashboard from '@/components/admin/AnalyticsDashboard';
import { useEventSchedule } from '@/hooks/useEventSchedule';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const ADMIN_USER = 'VeteransPlaza';
const ADMIN_PASS = 'HonorVets';
const CLEAR_PASS = 'HonorVets';
const EVENT_NAME = 'Veterans Plaza Heroes Family Picnic 2026';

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

function exportCSV(allShifts) {
  const headers = ['volunteer_id', 'first_name', 'last_name', 'email', 'phone', 'has_truck', 'date', 'role', 'timeslot', 'hours', 'event'];
  const rows = allShifts.map(s => headers.map(h => `"${(s[h] ?? '').toString().replace(/"/g, '""')}"`).join(','));
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'picnic_volunteer_registrations.csv'; a.click();
  URL.revokeObjectURL(url);
}

function RegistrationsTab({ allShifts, schedule, onRefresh }) {
  const [clearPasswordInput, setClearPasswordInput] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearError, setClearError] = useState('');
  const [clearing, setClearing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'grid'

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
        <div className="flex gap-2 flex-wrap items-center">
          <input
            placeholder="Search by name, ID, or email..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
          />
          {/* View toggle */}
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
          <button onClick={() => exportCSV(allShifts)}
            className="flex items-center gap-2 bg-slate-700 hover:bg-slate-800 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button onClick={() => exportSchedulePDF(schedule, allShifts, EVENT_NAME)}
            className="flex items-center gap-2 bg-red-700 hover:bg-red-800 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors">
            <FileText className="w-4 h-4" /> Export PDF
          </button>
          <button onClick={() => setShowClearConfirm(true)}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors">
            <Trash2 className="w-4 h-4" /> Clear All
          </button>
        </div>
      </div>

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

      <EmailPanel allShifts={allShifts} />

      {viewMode === 'list' ? (
        <VolunteerListView allShifts={filtered} onRefresh={onRefresh} />
      ) : (
        Object.keys(schedule).length > 0 ? (
          <RegistrationsGrid
            schedule={schedule}
            allShifts={filtered}
            onEdit={() => {}}
            onRefresh={onRefresh}
          />
        ) : (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center text-amber-800 text-sm">
            No schedule configured yet for this event. Use the Event Manager to set up a schedule, or switch to List view.
          </div>
        )
      )}
    </div>
  );
}

function VolunteerListView({ allShifts, onRefresh }) {
  // Group by volunteer
  const byVolunteer = {};
  allShifts.forEach(s => {
    if (!byVolunteer[s.volunteer_id]) {
      byVolunteer[s.volunteer_id] = { info: s, shifts: [] };
    }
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
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
        No registrations found.
      </div>
    );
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

export default function AdminDashboardPicknic() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('adminAuth') === 'true');
  const [allShifts, setAllShifts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('analytics');
  const { schedule } = useEventSchedule(EVENT_NAME);

  const handleLogin = () => {
    localStorage.setItem('adminAuth', 'true');
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    setIsLoggedIn(false);
  };

  const fetchShifts = () => {
    setLoading(true);
    base44.entities.VolunteerShift.filter({ event: EVENT_NAME }).then(data => {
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
            <p className="text-blue-200 mt-1 text-sm">Heroes Family Picnic 2026 · Staff View</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Link to={createPageUrl('AdminHome')} className="flex items-center gap-2 text-blue-300 hover:text-white text-sm border border-blue-700 hover:border-white rounded-lg px-3 py-2 transition-colors">
              ← Admin Home
            </Link>
            <Link to={createPageUrl('Home')} className="flex items-center gap-2 text-blue-300 hover:text-white text-sm border border-blue-700 hover:border-white rounded-lg px-3 py-2 transition-colors">
              <Home className="w-4 h-4" /> Home
            </Link>
            <button onClick={handleLogout} className="flex items-center gap-2 text-blue-300 hover:text-white text-sm border border-blue-700 hover:border-white rounded-lg px-3 py-2 transition-colors">
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>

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
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-400 text-lg">Loading volunteer data...</div>
        ) : (
          <>
            {activeTab === 'analytics' && <AnalyticsDashboard allShifts={allShifts} />}
            {activeTab === 'registrations' && <RegistrationsTab allShifts={allShifts} schedule={schedule} onRefresh={fetchShifts} />}
            {activeTab === 'emails' && <EmailTracker allShifts={allShifts} />}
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
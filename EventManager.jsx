import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, X, Save, Trash2, Edit2, ChevronDown, ChevronUp, CalendarDays, CheckCircle, Archive, FileEdit } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const ADMIN_PASS = 'HonorVets';
const ADMIN_USER = 'VeteransPlaza';

const STATUS_COLORS = {
  active: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  draft: 'bg-amber-100 text-amber-800 border-amber-300',
  archived: 'bg-slate-100 text-slate-600 border-slate-300',
};

const STARTER_SCHEDULE = {
  "Day 1": {
    "Information Booth": { times: ["8:00 AM - 10:00 AM", "10:00 AM - 12:00 PM", "12:00 PM - 2:00 PM"], limit: 2 }
  }
};

// ── Schedule Editor ───────────────────────────────────────────────
function ScheduleEditor({ schedule, onChange, roleDescriptions, onRoleDescriptionsChange }) {
  const [newDay, setNewDay] = useState('');
  const [newRoleDay, setNewRoleDay] = useState('');
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleLimit, setNewRoleLimit] = useState(2);
  const [newTimeDay, setNewTimeDay] = useState('');
  const [newTimeRole, setNewTimeRole] = useState('');
  const [newTimeValue, setNewTimeValue] = useState('');

  const update = (fn) => {
    const s = JSON.parse(JSON.stringify(schedule));
    fn(s);
    onChange(s);
  };

  const addDay = () => {
    if (!newDay.trim()) return;
    update(s => { if (!s[newDay.trim()]) s[newDay.trim()] = {}; });
    setNewDay('');
  };

  const removeDay = (day) => update(s => { delete s[day]; });

  const addRole = (day) => {
    if (!newRoleName.trim()) return;
    update(s => { if (!s[day][newRoleName.trim()]) s[day][newRoleName.trim()] = { times: [], limit: newRoleLimit }; });
    setNewRoleName(''); setNewRoleLimit(2);
  };

  const removeRole = (day, role) => update(s => { delete s[day][role]; });

  const updateLimit = (day, role, val) => update(s => { s[day][role].limit = Math.max(1, parseInt(val) || 1); });

  const addTime = (day, role) => {
    if (!newTimeValue.trim()) return;
    update(s => { if (!s[day][role].times.includes(newTimeValue.trim())) s[day][role].times.push(newTimeValue.trim()); });
    setNewTimeValue('');
  };

  const removeTime = (day, role, time) => update(s => { s[day][role].times = s[day][role].times.filter(t => t !== time); });

  return (
    <div className="space-y-4">
      {/* Add day */}
      <div className="flex gap-2">
        <input placeholder="New day label, e.g. Thursday, May 21" value={newDay} onChange={e => setNewDay(e.target.value)}
          className="flex-1 border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <button onClick={addDay} className="bg-blue-900 hover:bg-blue-800 text-white font-bold px-4 py-2 rounded-xl text-sm flex items-center gap-1">
          <Plus className="w-4 h-4" /> Add Day
        </button>
      </div>

      {Object.entries(schedule).map(([day, roles]) => (
        <div key={day} className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="bg-blue-950 text-white px-4 py-2.5 flex items-center justify-between">
            <span className="font-bold text-sm">{day}</span>
            <button onClick={() => removeDay(day)} className="text-red-300 hover:text-red-100 text-xs flex items-center gap-1">
              <X className="w-3 h-3" /> Remove Day
            </button>
          </div>
          <div className="p-4 space-y-3">
            {Object.entries(roles).map(([role, { times, limit }]) => (
              <div key={role} className="bg-slate-50 rounded-xl border border-slate-200 p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-700">{role}</span>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-slate-500">Max/slot:</label>
                    <input type="number" min={1} value={limit} onChange={e => updateLimit(day, role, e.target.value)}
                      className="w-14 border-2 border-slate-200 rounded-lg px-2 py-1 text-xs text-center focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <button onClick={() => removeRole(day, role)} className="text-xs text-red-600 hover:text-red-800 border border-red-200 bg-red-50 px-2 py-1 rounded-lg flex items-center gap-1">
                      <X className="w-3 h-3" /> Remove
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {times.map(t => (
                    <span key={t} className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-2 py-0.5 text-xs text-slate-700">
                      {t}
                      <button onClick={() => removeTime(day, role, t)} className="text-slate-400 hover:text-red-600"><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2 mb-3">
                  <input placeholder="e.g. 8:00 AM - 10:00 AM"
                    value={newTimeDay === day && newTimeRole === role ? newTimeValue : ''}
                    onFocus={() => { setNewTimeDay(day); setNewTimeRole(role); }}
                    onChange={e => { setNewTimeDay(day); setNewTimeRole(role); setNewTimeValue(e.target.value); }}
                    className="flex-1 border border-slate-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500" />
                  <button onClick={() => { if (newTimeDay === day && newTimeRole === role) addTime(day, role); }}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-xs font-semibold">+ Time</button>
                </div>
                {/* Role description fields */}
                <div className="border-t border-slate-200 pt-2 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-500 mb-1">Role Description (shown on sign-up page)</p>
                  <div className="flex gap-1.5">
                    <input
                      placeholder="Icon emoji (e.g. 🍔)"
                      value={roleDescriptions?.[role]?.icon || ''}
                      onChange={e => onRoleDescriptionsChange({ ...roleDescriptions, [role]: { ...(roleDescriptions?.[role] || {}), icon: e.target.value } })}
                      className="w-20 border border-slate-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <input
                      placeholder="Short description (one line)"
                      value={roleDescriptions?.[role]?.short || ''}
                      onChange={e => onRoleDescriptionsChange({ ...roleDescriptions, [role]: { ...(roleDescriptions?.[role] || {}), short: e.target.value } })}
                      className="flex-1 border border-slate-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <textarea
                    placeholder="Full detail description (shown when expanded)"
                    value={roleDescriptions?.[role]?.detail || ''}
                    onChange={e => onRoleDescriptionsChange({ ...roleDescriptions, [role]: { ...(roleDescriptions?.[role] || {}), detail: e.target.value } })}
                    rows={2}
                    className="w-full border border-slate-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                  />
                </div>
              </div>
            ))}
            {/* Add role */}
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-3 flex flex-wrap gap-2">
              <input placeholder="Role name" value={newRoleDay === day ? newRoleName : ''}
                onFocus={() => setNewRoleDay(day)}
                onChange={e => { setNewRoleDay(day); setNewRoleName(e.target.value); }}
                className="flex-1 min-w-32 border border-slate-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500" />
              <input type="number" min={1} placeholder="Limit"
                value={newRoleDay === day ? newRoleLimit : 2}
                onFocus={() => setNewRoleDay(day)}
                onChange={e => { setNewRoleDay(day); setNewRoleLimit(parseInt(e.target.value) || 1); }}
                className="w-16 border border-slate-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500" />
              <button onClick={() => { if (newRoleDay === day) addRole(day); }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1">
                <Plus className="w-3 h-3" /> Add Role
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Create/Edit Event Modal ───────────────────────────────────────
function EventModal({ event, onSave, onClose }) {
  const isEdit = !!event;
  const [name, setName] = useState(event?.name || '');
  const [description, setDescription] = useState(event?.description || '');
  const [startDate, setStartDate] = useState(event?.start_date || '');
  const [endDate, setEndDate] = useState(event?.end_date || '');
  const [eventTime, setEventTime] = useState(event?.event_time || '');
  const [status, setStatus] = useState(event?.status || 'draft');
  const [schedule, setSchedule] = useState(event?.schedule ? JSON.parse(JSON.stringify(event.schedule)) : JSON.parse(JSON.stringify(STARTER_SCHEDULE)));
  const [roleDescriptions, setRoleDescriptions] = useState(event?.role_descriptions ? JSON.parse(JSON.stringify(event.role_descriptions)) : {});
  const [saving, setSaving] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    const data = { name: name.trim(), description, start_date: startDate, end_date: endDate, event_time: eventTime, status, schedule, role_descriptions: roleDescriptions };
    if (isEdit) {
      await base44.entities.VEvent.update(event.id, data);
    } else {
      await base44.entities.VEvent.create(data);
    }
    onSave();
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 px-4 py-8 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-bold text-slate-800">{isEdit ? 'Edit Event' : 'Create New Event'}</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400 hover:text-slate-700" /></button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Event Name *</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Memorial Day Weekend 2027"
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder="Brief event description..."
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Start Date</label>
              <input value={startDate} onChange={e => setStartDate(e.target.value)} placeholder="e.g. May 21, 2026"
                className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">End Date</label>
              <input value={endDate} onChange={e => setEndDate(e.target.value)} placeholder="e.g. May 25, 2026"
                className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Event Time</label>
            <input value={eventTime} onChange={e => setEventTime(e.target.value)} placeholder="e.g. 10:00 AM – 3:00 PM"
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)}
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="draft">Draft — not visible to public</option>
              <option value="active">Active — open for sign-ups</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Schedule section */}
          <div>
            <button onClick={() => setShowSchedule(v => !v)}
              className="flex items-center gap-2 text-sm font-semibold text-blue-900 hover:text-blue-700 w-full justify-between border border-blue-200 rounded-xl px-4 py-2.5 bg-blue-50 hover:bg-blue-100 transition-colors">
              <span>📅 Edit Shift Schedule ({Object.keys(schedule).length} days, {Object.values(schedule).reduce((a, r) => a + Object.keys(r).length, 0)} roles)</span>
              {showSchedule ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showSchedule && (
              <div className="mt-3">
                <ScheduleEditor schedule={schedule} onChange={setSchedule} roleDescriptions={roleDescriptions} onRoleDescriptionsChange={setRoleDescriptions} />
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2 px-6 pb-6">
          <button onClick={handleSave} disabled={saving || !name.trim()}
            className="flex-1 bg-blue-900 hover:bg-blue-800 disabled:bg-slate-300 text-white font-bold py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2">
            <Save className="w-4 h-4" />{saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Event'}
          </button>
          <button onClick={onClose} className="flex-1 border border-slate-300 text-slate-600 font-medium py-2.5 rounded-xl text-sm hover:bg-slate-50 transition-colors">Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────
export default function EventManager() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('adminAuth') === 'true');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deletingEvent, setDeletingEvent] = useState(null);

  const handleLogin = (e) => {
    e.preventDefault();
    if (username.toLowerCase() === ADMIN_USER.toLowerCase() && password === ADMIN_PASS) {
      localStorage.setItem('adminAuth', 'true');
      setIsLoggedIn(true);
    } else {
      setLoginError('Incorrect username or password.');
    }
  };

  const fetchEvents = async () => {
    setLoading(true);
    const data = await base44.entities.VEvent.list('-created_date');
    setEvents(data);
    setLoading(false);
  };

  useEffect(() => { if (isLoggedIn) fetchEvents(); }, [isLoggedIn]);

  const handleDelete = async () => {
    await base44.entities.VEvent.delete(deletingEvent.id);
    setDeletingEvent(null);
    fetchEvents();
  };

  const toggleStatus = async (event) => {
    const next = event.status === 'active' ? 'draft' : 'active';
    await base44.entities.VEvent.update(event.id, { status: next });
    fetchEvents();
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex flex-col">
        <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white py-10 text-center">
          <h1 className="text-3xl font-bold">Veterans Plaza — Admin</h1>
          <p className="text-blue-300 text-sm mt-1">Event Manager</p>
        </div>
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-10 w-full max-w-sm">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Admin Sign In</h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)}
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)}
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {loginError && <p className="text-red-600 text-sm">{loginError}</p>}
              <button type="submit" className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold py-3 rounded-xl transition-colors">Sign In</button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white">
        <div className="max-w-5xl mx-auto px-4 py-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699a645257284733dfa8992c/d32011a4d_VPNC_Logo_F.png" alt="VPNC Logo" className="w-10 h-10" />
              <div>
                <h1 className="text-2xl font-bold">Event Manager</h1>
                <p className="text-blue-200 text-xs">Veterans Plaza of Northern Colorado</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to={createPageUrl('AdminHome')} className="text-blue-300 hover:text-white text-sm border border-blue-700 hover:border-white rounded-lg px-3 py-2 transition-colors">
              ← Admin Home
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">All Events</h2>
            <p className="text-sm text-slate-500 mt-0.5">Create and manage volunteer events with custom shift schedules.</p>
          </div>
          <button onClick={() => { setEditingEvent(null); setShowModal(true); }}
            className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors">
            <Plus className="w-4 h-4" /> New Event
          </button>
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-400">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-slate-200">
            <CalendarDays className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No events yet.</p>
            <p className="text-slate-400 text-sm mt-1">Click "New Event" to create your first event with a custom shift schedule.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {events.map(event => (
              <div key={event.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="flex items-start justify-between p-5 gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="text-lg font-bold text-slate-800">{event.name}</h3>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${STATUS_COLORS[event.status] || STATUS_COLORS.draft}`}>
                        {event.status}
                      </span>
                    </div>
                    {event.description && <p className="text-sm text-slate-500 mb-2">{event.description}</p>}
                    {(event.start_date || event.end_date) && (
                      <p className="text-xs text-slate-400 flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" />
                        {event.start_date}{event.end_date ? ` — ${event.end_date}` : ''}
                      </p>
                    )}
                    {event.schedule && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {Object.entries(event.schedule).map(([day, roles]) => (
                          <span key={day} className="text-xs bg-slate-100 text-slate-600 border border-slate-200 rounded-lg px-2 py-0.5">
                            {day} · {Object.keys(roles).length} role{Object.keys(roles).length !== 1 ? 's' : ''}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <button onClick={() => { setEditingEvent(event); setShowModal(true); }}
                      className="flex items-center gap-1.5 text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg transition-colors">
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                    <button onClick={() => toggleStatus(event)}
                      className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                        event.status === 'active'
                          ? 'bg-amber-50 text-amber-700 hover:bg-amber-100 border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200'
                      }`}>
                      {event.status === 'active' ? <><Archive className="w-3 h-3" /> Set Draft</> : <><CheckCircle className="w-3 h-3" /> Set Active</>}
                    </button>
                    <button onClick={() => setDeletingEvent(event)}
                      className="flex items-center gap-1.5 text-xs bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-lg transition-colors">
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <EventModal
          event={editingEvent}
          onSave={() => { setShowModal(false); setEditingEvent(null); fetchEvents(); }}
          onClose={() => { setShowModal(false); setEditingEvent(null); }}
        />
      )}

      {/* Delete Confirm */}
      {deletingEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-2">Delete Event?</h3>
            <p className="text-sm text-slate-500 mb-5">Are you sure you want to delete <strong>{deletingEvent.name}</strong>? This cannot be undone.</p>
            <div className="flex gap-2">
              <button onClick={handleDelete} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-sm transition-colors">Delete</button>
              <button onClick={() => setDeletingEvent(null)} className="flex-1 border border-slate-300 text-slate-600 py-2.5 rounded-xl text-sm hover:bg-slate-50 transition-colors">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
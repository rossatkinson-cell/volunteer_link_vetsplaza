import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Plus, Upload, RefreshCw, Search, Trash2, Mail, Phone, X, Download, Send, History, Users, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import MailMergeModal from '@/components/contactlist/MailMergeModal';
import MailMergeHistory from '@/components/contactlist/MailMergeHistory';
import ContactGroupsPanel from '@/components/contactlist/ContactGroupsPanel';

function AddContactModal({ onClose, onSave }) {
  const [form, setForm] = useState({ organization: '', first_name: '', last_name: '', email: '', phone: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSave({ ...form, source: 'manual' });
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-slate-800">Add Contact</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400 hover:text-slate-700" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Organization</label>
            <input value={form.organization} onChange={e => setForm(p => ({ ...p, organization: e.target.value }))}
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">First Name</label>
              <input value={form.first_name} onChange={e => setForm(p => ({ ...p, first_name: e.target.value }))}
                className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Last Name</label>
              <input value={form.last_name} onChange={e => setForm(p => ({ ...p, last_name: e.target.value }))}
                className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Email <span className="text-red-500">*</span></label>
            <input required type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
            <input type="tel" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Notes</label>
            <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} rows={2}
              className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="submit" disabled={saving}
              className="flex-1 bg-blue-900 hover:bg-blue-800 disabled:bg-slate-300 text-white font-bold py-2.5 rounded-xl text-sm transition-colors">
              {saving ? 'Saving...' : 'Add Contact'}
            </button>
            <button type="button" onClick={onClose}
              className="flex-1 border border-slate-300 text-slate-600 font-medium py-2.5 rounded-xl text-sm hover:bg-slate-50 transition-colors">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ContactRow({ contact, selected, onToggle, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const sourceColors = {
    volunteer_signup: 'bg-blue-100 text-blue-700',
    manual: 'bg-slate-100 text-slate-600',
    csv_import: 'bg-emerald-100 text-emerald-700',
    email_upload: 'bg-amber-100 text-amber-700',
  };
  return (
    <tr className={`border-b border-slate-100 hover:bg-slate-50 transition-colors ${selected ? 'bg-blue-50' : ''}`}>
      <td className="px-3 py-3">
        <input type="checkbox" checked={selected} onChange={() => onToggle(contact.id)}
          className="w-4 h-4 accent-blue-700 cursor-pointer" />
      </td>
      <td className="px-4 py-3 text-sm text-slate-600">{contact.organization || '—'}</td>
      <td className="px-4 py-3">
        <div className="font-semibold text-slate-800 text-sm">{contact.first_name} {contact.last_name}</div>
        {contact.volunteer_id && <div className="text-xs text-slate-400 font-mono">{contact.volunteer_id}</div>}
      </td>
      <td className="px-4 py-3">
        <a href={`mailto:${contact.email}`} className="text-sm text-blue-700 hover:underline flex items-center gap-1">
          <Mail className="w-3.5 h-3.5" />{contact.email}
        </a>
      </td>
      <td className="px-4 py-3 text-sm text-slate-600">
        {contact.phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-slate-400" />{contact.phone}</span>}
      </td>
      <td className="px-4 py-3">
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${sourceColors[contact.source] || 'bg-slate-100 text-slate-600'}`}>
          {contact.source?.replace(/_/g, ' ') || '—'}
        </span>
      </td>
      <td className="px-4 py-3 text-xs text-slate-500 max-w-[120px] truncate">{contact.notes}</td>
      <td className="px-4 py-3">
        {confirming ? (
          <div className="flex gap-1">
            <button onClick={() => { onDelete(contact.id); setConfirming(false); }}
              className="text-xs bg-red-600 text-white px-2 py-1 rounded transition-colors hover:bg-red-700">Delete</button>
            <button onClick={() => setConfirming(false)}
              className="text-xs border border-slate-300 text-slate-600 px-2 py-1 rounded transition-colors hover:bg-slate-100">Cancel</button>
          </div>
        ) : (
          <button onClick={() => setConfirming(true)} className="text-slate-300 hover:text-red-500 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </td>
    </tr>
  );
}

export default function ContactListPage() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');
  const [importing, setImporting] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [showMailMerge, setShowMailMerge] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activeTab, setActiveTab] = useState('contacts'); // 'contacts' | 'history'
  const [activeGroupId, setActiveGroupId] = useState(null);
  const [groups, setGroups] = useState([]);
  const csvRef = useRef();
  const emailRef = useRef();

  const load = async () => {
    setLoading(true);
    const data = await base44.entities.ContactList.list('-created_date');
    setContacts(data);
    setLoading(false);
  };

  const loadGroups = async () => {
    const data = await base44.entities.ContactGroup.list('-created_date');
    setGroups(data);
  };

  useEffect(() => { load(); loadGroups(); }, []);

  const addContact = async (data) => {
    const existing = contacts.find(c => c.email?.toLowerCase() === data.email?.toLowerCase());
    if (existing) return;
    const created = await base44.entities.ContactList.create(data);
    setContacts(prev => [created, ...prev]);
  };

  const deleteContact = async (id) => {
    await base44.entities.ContactList.delete(id);
    setContacts(prev => prev.filter(c => c.id !== id));
    setSelectedIds(prev => { const s = new Set(prev); s.delete(id); return s; });
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });
  };

  const massDelete = async () => {
    setDeleting(true);
    const ids = Array.from(selectedIds);
    await Promise.all(ids.map(id => base44.entities.ContactList.delete(id)));
    setContacts(prev => prev.filter(c => !selectedIds.has(c.id)));
    setSelectedIds(new Set());
    setShowDeleteConfirm(false);
    setDeleting(false);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(c => c.id)));
    }
  };

  const handleSelectGroup = (groupId) => {
    setActiveGroupId(groupId);
    setSelectedIds(new Set());
    if (groupId) {
      const group = groups.find(g => g.id === groupId);
      if (group) setSelectedIds(new Set(group.contact_ids || []));
    }
  };

  const syncFromShifts = async () => {
    setSyncing(true);
    setSyncMsg('');
    const shifts = await base44.entities.VolunteerShift.list();
    const existingEmails = new Set(contacts.map(c => c.email?.toLowerCase()));
    let added = 0;
    const seen = new Set();
    for (const s of shifts) {
      if (!s.email || seen.has(s.email.toLowerCase()) || existingEmails.has(s.email.toLowerCase())) continue;
      seen.add(s.email.toLowerCase());
      await base44.entities.ContactList.create({
        first_name: s.first_name,
        last_name: s.last_name,
        email: s.email,
        phone: s.phone,
        volunteer_id: s.volunteer_id,
        source: 'volunteer_signup',
        tags: [s.event || 'Memorial Day Weekend 2026'],
      });
      added++;
    }
    await load();
    setSyncMsg(`Synced ${added} new contact${added !== 1 ? 's' : ''} from volunteer sign-ups.`);
    setSyncing(false);
  };

  const handleCsvUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImporting(true);
    setSyncMsg('');
    const text = await file.text();
    const lines = text.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));

    const MILESTONES = [
      { hours: 5,    name: "First Step" },
      { hours: 10,   name: "Bronze Contributor" },
      { hours: 25,   name: "Silver Supporter" },
      { hours: 50,   name: "Gold Hero" },
      { hours: 100,  name: "Platinum Legend" },
      { hours: 250,  name: "Diamond Vanguard" },
      { hours: 500,  name: "Distinguished Service" },
      { hours: 1000, name: "Hall of Fame" },
    ];

    // Fetch all archived shifts once to look up milestones by email
    const allArchived = await base44.entities.ArchivedShift.list();
    const hoursByEmail = {};
    allArchived.forEach(s => {
      if (!s.email) return;
      const em = s.email.toLowerCase();
      hoursByEmail[em] = (hoursByEmail[em] || 0) + (s.hours || 0);
    });

    const getMilestone = (email) => {
      const totalHours = hoursByEmail[email?.toLowerCase()] || 0;
      let milestone = null;
      for (const m of MILESTONES) {
        if (totalHours >= m.hours) milestone = m;
      }
      return milestone;
    };

    let added = 0;
    for (let i = 1; i < lines.length; i++) {
      const vals = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
      const row = {};
      headers.forEach((h, idx) => { row[h] = vals[idx] || ''; });
      if (!row.email) continue;
      const firstName = (row.first_name || row.firstname || row['first name'] || '').trim().toLowerCase();
      const lastName = (row.last_name || row.lastname || row['last name'] || '').trim().toLowerCase();
      const org = (row.organization || '').trim().toLowerCase();
      const isDuplicate = contacts.some(c =>
        c.email?.toLowerCase() === row.email.toLowerCase() &&
        (c.first_name || '').trim().toLowerCase() === firstName &&
        (c.last_name || '').trim().toLowerCase() === lastName
      );
      if (isDuplicate) continue;
      const milestone = getMilestone(row.email);
      const milestoneNote = milestone ? `Volunteer Milestone: ${milestone.name}` : '';
      const baseNotes = row.notes || '';
      const notes = [baseNotes, milestoneNote].filter(Boolean).join(' | ');
      await base44.entities.ContactList.create({
        organization: row.organization || '',
        first_name: row.first_name || row.firstname || row['first name'] || '',
        last_name: row.last_name || row.lastname || row['last name'] || '',
        email: row.email,
        phone: row.phone || '',
        notes,
        source: 'csv_import',
      });
      added++;
    }
    await load();
    setSyncMsg(`Imported ${added} new contact${added !== 1 ? 's' : ''} from CSV.`);
    setImporting(false);
    e.target.value = '';
  };

  const handleEmailUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImporting(true);
    setSyncMsg('');
    const text = await file.text();
    const emails = text.split(/[\n,;]+/).map(em => em.trim().toLowerCase()).filter(em => em.includes('@'));
    const existingEmails = new Set(contacts.map(c => c.email?.toLowerCase()));
    let added = 0;
    for (const email of emails) {
      if (existingEmails.has(email)) continue;
      existingEmails.add(email);
      await base44.entities.ContactList.create({ email, source: 'email_upload' });
      added++;
    }
    await load();
    setSyncMsg(`Imported ${added} new email address${added !== 1 ? 'es' : ''} from file.`);
    setImporting(false);
    e.target.value = '';
  };

  const exportCsv = () => {
    const rows = [['organization', 'first_name', 'last_name', 'email', 'phone', 'volunteer_id', 'source', 'notes']];
    contacts.forEach(c => rows.push([c.organization || '', c.first_name || '', c.last_name || '', c.email || '', c.phone || '', c.volunteer_id || '', c.source || '', c.notes || '']));
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'vpnc_contacts.csv'; a.click();
  };

  // Filter contacts by group and search
  const groupContactIds = activeGroupId ? new Set((groups.find(g => g.id === activeGroupId)?.contact_ids) || []) : null;
  const filtered = contacts.filter(c => {
    if (groupContactIds && !groupContactIds.has(c.id)) return false;
    const q = search.toLowerCase();
    return !q || [c.organization, c.first_name, c.last_name, c.email, c.phone, c.volunteer_id, c.notes].some(f => f?.toLowerCase().includes(q));
  });

  const allSelected = filtered.length > 0 && filtered.every(c => selectedIds.has(c.id));
  const activeGroup = groups.find(g => g.id === activeGroupId);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white">
        <div className="max-w-7xl mx-auto px-4 py-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699a645257284733dfa8992c/d32011a4d_VPNC_Logo_F.png" alt="VPNC Logo" className="w-10 h-10 drop-shadow-md" />
            <div>
              <h1 className="text-2xl font-bold">Veterans Plaza — Admin</h1>
              <p className="text-blue-200 text-sm">Contact List & Mail Merge</p>
            </div>
          </div>
          <Link to={createPageUrl('AdminHome')} className="text-blue-300 hover:text-white text-sm border border-blue-700 hover:border-white rounded-lg px-3 py-2 transition-colors">
            ← Admin Home
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-200">
          <button onClick={() => setActiveTab('contacts')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'contacts' ? 'border-blue-800 text-blue-900' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <Users className="w-4 h-4" /> Contacts
          </button>
          <button onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'history' ? 'border-blue-800 text-blue-900' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <History className="w-4 h-4" /> Mail Merge History
          </button>
        </div>

        {activeTab === 'history' ? (
          <MailMergeHistory />
        ) : (
          <div className="flex gap-6">
            {/* Left: Groups sidebar */}
            <div className="w-56 shrink-0">
              <ContactGroupsPanel
                contacts={contacts}
                onSelectGroup={handleSelectGroup}
                activeGroupId={activeGroupId}
                onGroupsChange={loadGroups}
              />
            </div>

            {/* Right: Main content */}
            <div className="flex-1 min-w-0">
              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 text-center">
                  <div className="text-3xl font-bold text-blue-900">{contacts.length}</div>
                  <div className="text-xs text-slate-500 mt-1">Total Contacts</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 text-center">
                  <div className="text-3xl font-bold text-emerald-700">{contacts.filter(c => c.source === 'volunteer_signup').length}</div>
                  <div className="text-xs text-slate-500 mt-1">From Sign-Ups</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 text-center">
                  <div className="text-3xl font-bold text-amber-600">{contacts.filter(c => c.source === 'csv_import' || c.source === 'email_upload').length}</div>
                  <div className="text-xs text-slate-500 mt-1">Imported</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 text-center">
                  <div className="text-3xl font-bold text-slate-600">{contacts.filter(c => c.source === 'manual').length}</div>
                  <div className="text-xs text-slate-500 mt-1">Manual</div>
                </div>
              </div>

              {/* Group banner */}
              {activeGroup && (
                <div className="bg-blue-50 border border-blue-200 rounded-2xl px-5 py-3 mb-4 flex items-center justify-between">
                  <div className="text-sm font-semibold text-blue-900">
                    Showing group: <span className="font-bold">{activeGroup.name}</span>
                    <span className="ml-2 text-blue-600">({filtered.length} contacts)</span>
                  </div>
                  <button onClick={() => handleSelectGroup(null)} className="text-xs text-blue-500 hover:text-blue-800 border border-blue-200 px-2.5 py-1 rounded-lg transition-colors">
                    Clear filter
                  </button>
                </div>
              )}

              {/* Action bar */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 mb-4">
                <div className="flex flex-wrap gap-3 items-center justify-between">
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => setShowAdd(true)}
                      className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-colors">
                      <Plus className="w-4 h-4" /> Add Contact
                    </button>
                    <button onClick={syncFromShifts} disabled={syncing}
                      className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-colors">
                      <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                      {syncing ? 'Syncing...' : 'Sync Volunteers'}
                    </button>
                    <button onClick={() => csvRef.current.click()} disabled={importing}
                      className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-colors">
                      <Upload className="w-4 h-4" /> Import CSV
                    </button>
                    <button onClick={() => emailRef.current.click()} disabled={importing}
                      className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-colors">
                      <Mail className="w-4 h-4" /> Upload Emails
                    </button>
                    <button onClick={exportCsv}
                      className="flex items-center gap-2 border border-slate-300 text-slate-600 hover:bg-slate-100 font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors">
                      <Download className="w-4 h-4" /> Export CSV
                    </button>
                  </div>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="text" placeholder="Search contacts..." value={search} onChange={e => setSearch(e.target.value)}
                      className="border-2 border-slate-200 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-56" />
                  </div>
                </div>
                {syncMsg && (
                  <div className="mt-3 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2">✅ {syncMsg}</div>
                )}
              </div>

              {/* Mail Merge bar */}
              {selectedIds.size > 0 && (
                <div className="bg-blue-900 text-white rounded-2xl px-5 py-4 mb-4 flex items-center justify-between gap-4">
                  <div className="text-sm font-semibold">
                    {selectedIds.size} contact{selectedIds.size !== 1 ? 's' : ''} selected
                    {activeGroup && <span className="ml-2 text-blue-300">(group: {activeGroup.name})</span>}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setShowMailMerge(true)}
                      className="flex items-center gap-2 bg-white text-blue-900 hover:bg-blue-50 font-bold px-5 py-2.5 rounded-xl text-sm transition-colors">
                      <Send className="w-4 h-4" /> Mail Merge
                    </button>
                    <button onClick={() => setShowDeleteConfirm(true)}
                      className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors">
                      <Trash2 className="w-4 h-4" /> Delete Selected
                    </button>
                    <button onClick={() => setSelectedIds(new Set())}
                      className="flex items-center gap-1 text-blue-300 hover:text-white text-sm px-3 py-2 rounded-xl border border-blue-700 hover:border-white transition-colors">
                      <X className="w-4 h-4" /> Clear
                    </button>
                  </div>
                </div>
              )}

              {/* Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {loading ? (
                  <div className="py-16 text-center text-slate-400">Loading contacts...</div>
                ) : filtered.length === 0 ? (
                  <div className="py-16 text-center text-slate-400">
                    {search ? 'No contacts match your search.' : activeGroupId ? 'No contacts in this group.' : 'No contacts yet. Click "Sync Volunteers" to import sign-ups.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="px-3 py-3">
                            <input type="checkbox" checked={allSelected} onChange={toggleSelectAll}
                              className="w-4 h-4 accent-blue-700 cursor-pointer" />
                          </th>
                          <th className="text-left px-4 py-3 font-semibold text-slate-600">Organization</th>
                          <th className="text-left px-4 py-3 font-semibold text-slate-600">Name</th>
                          <th className="text-left px-4 py-3 font-semibold text-slate-600">Email</th>
                          <th className="text-left px-4 py-3 font-semibold text-slate-600">Phone</th>
                          <th className="text-left px-4 py-3 font-semibold text-slate-600">Source</th>
                          <th className="text-left px-4 py-3 font-semibold text-slate-600">Notes</th>
                          <th className="px-4 py-3"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map(c => (
                          <ContactRow key={c.id} contact={c} selected={selectedIds.has(c.id)} onToggle={toggleSelect} onDelete={deleteContact} />
                        ))}
                      </tbody>
                    </table>
                    <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-400">
                      Showing {filtered.length} of {contacts.length} contacts
                      {selectedIds.size > 0 && <span className="ml-2 text-blue-700 font-semibold">· {selectedIds.size} selected</span>}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Hidden file inputs */}
      <input ref={csvRef} type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} />
      <input ref={emailRef} type="file" accept=".txt,.csv" className="hidden" onChange={handleEmailUpload} />

      {showAdd && <AddContactModal onClose={() => setShowAdd(false)} onSave={addContact} />}
      {showMailMerge && (
        <MailMergeModal
          contacts={contacts}
          selectedIds={Array.from(selectedIds)}
          onClose={() => setShowMailMerge(false)}
        />
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">Delete {selectedIds.size} Contact{selectedIds.size !== 1 ? 's' : ''}?</h3>
                <p className="text-sm text-slate-500">This action cannot be undone.</p>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button
                onClick={massDelete}
                disabled={deleting}
                className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
              >
                {deleting ? 'Deleting...' : `Delete ${selectedIds.size} Contact${selectedIds.size !== 1 ? 's' : ''}`}
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="flex-1 border border-slate-300 text-slate-600 font-medium py-2.5 rounded-xl text-sm hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
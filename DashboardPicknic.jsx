import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Home, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import VolunteerSearch from '@/components/dashboard/VolunteerSearch';
import StatsOverview from '@/components/dashboard/StatsOverview';

export default function DashboardPicknic() {
  const [allShifts, setAllShifts] = useState([]);
  const [myShifts, setMyShifts] = useState([]);
  const [searchedId, setSearchedId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotFirstName, setForgotFirstName] = useState('');
  const [forgotLastName, setForgotLastName] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [foundVpncId, setFoundVpncId] = useState('');

  useEffect(() => {
    base44.entities.VolunteerShift.filter({ event: "Veterans Plaza Heroes Family Picnic 2026" }).then(setAllShifts);
  }, []);

  const handleSearch = async (volunteerId) => {
    setIsLoading(true);
    setHasSearched(true);
    setNotFound(false);
    const formattedId = volunteerId.startsWith('VPNC-') ? volunteerId : `VPNC-${volunteerId}`;
    const results = allShifts.filter(s => s.volunteer_id === formattedId);
    if (results.length === 0) {
      setNotFound(true);
      setMyShifts([]);
    } else {
      setMyShifts(results);
      setNotFound(false);
    }
    setSearchedId(formattedId);
    setIsLoading(false);
  };

  const handleForgotVpnc = async (e) => {
    e.preventDefault();
    setForgotError('');
    setFoundVpncId('');
    setForgotLoading(true);
    
    const shifts = await base44.entities.VolunteerShift.filter({
      first_name: forgotFirstName.trim(),
      last_name: forgotLastName.trim(),
      email: forgotEmail.trim(),
      event: "Veterans Plaza Heroes Family Picnic 2026"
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

  const totalHours = myShifts.reduce((sum, shift) => sum + (shift.hours || 0), 0);
  const totalShifts = myShifts.length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white">
        <div className="max-w-4xl mx-auto px-4 py-12 md:py-16">
          <div className="flex items-center justify-center gap-4 mb-3">
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699a645257284733dfa8992c/d32011a4d_VPNC_Logo_F.png" alt="VPNC Logo" className="w-14 h-14 drop-shadow-md" />
            <div className="text-left">
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Veterans Plaza</h1>
              <p className="text-blue-300 text-sm">of Northern Colorado</p>
            </div>
          </div>
          <p className="text-center text-blue-200 text-lg mb-4">
            Heroes Family Picnic Dashboard
          </p>
          <div className="flex flex-wrap justify-center gap-2 mb-4">
            <Link to={createPageUrl('Home')} className="flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
              <Home className="w-4 h-4" /> Home
            </Link>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 md:p-8">
            <p className="text-center text-blue-100 mb-2">
              Enter your Volunteer ID to view your scheduled shifts
            </p>
            <p className="text-center text-blue-300 text-sm mb-6">
              Your ID looks like this: <span className="font-mono font-semibold text-white">VPNC-1234</span>
            </p>
            <VolunteerSearch onSearch={handleSearch} isLoading={isLoading} onForgotClick={() => setShowForgotModal(true)} />
          </div>
        </div>
      </div>

      {/* Forgot VPNC Modal */}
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
                  onClick={resetForgotModal}
                  className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-500 mb-4">Enter your information to find your volunteer ID.</p>
                <form onSubmit={handleForgotVpnc} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">First Name</label>
                    <input
                      type="text"
                      value={forgotFirstName}
                      onChange={e => setForgotFirstName(e.target.value)}
                      required
                      className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Last Name</label>
                    <input
                      type="text"
                      value={forgotLastName}
                      onChange={e => setForgotLastName(e.target.value)}
                      required
                      className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={e => setForgotEmail(e.target.value)}
                      required
                      className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  {forgotError && <p className="text-red-600 text-sm font-medium">{forgotError}</p>}
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full bg-blue-900 hover:bg-blue-800 disabled:bg-slate-300 text-white font-bold py-2.5 rounded-xl transition-colors text-sm"
                  >
                    {forgotLoading ? 'Searching...' : 'Find My ID'}
                  </button>
                </form>
                <button
                  onClick={resetForgotModal}
                  className="w-full text-center text-sm text-slate-400 hover:text-slate-600 py-2 mt-2"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 py-8 md:py-12">
        {/* Personal stats shown after search */}
        <AnimatePresence>
          {hasSearched && notFound && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-8 text-center py-6 bg-amber-50 border border-amber-200 rounded-2xl"
            >
              <Users className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <p className="text-amber-800 font-medium">No records found for <span className="font-bold">{searchedId}</span>. Please check your ID.</p>
            </motion.div>
          )}
          {hasSearched && !notFound && myShifts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-8"
            >
              <StatsOverview totalHours={totalHours} totalShifts={totalShifts} volunteerId={searchedId} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Shifts List */}
        {hasSearched && !notFound && myShifts.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-slate-800">Your Shifts</h2>
            {myShifts.map((shift) => (
              <div key={shift.id} className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-lg text-slate-800">{shift.role}</h3>
                    <p className="text-sm text-slate-600 mt-1">{shift.date}</p>
                    <p className="text-base font-semibold text-blue-700 mt-1">{shift.timeslot}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-900">{shift.hours}</div>
                    <div className="text-xs text-slate-400">hours</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-4xl mx-auto px-4 py-6 text-center text-sm text-slate-500">
          Veterans Plaza Volunteer Program • Heroes Family Picnic 2026
        </div>
      </footer>
    </div>
  );
}
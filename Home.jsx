import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Flag, Mail, ChevronRight, CalendarDays, LogIn, CheckSquare } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import SponsorsSection from '@/components/SponsorsSection';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const EVENT_CONFIG = [
  {
    name: "Memorial Day Weekend 2026",
    dates: "May 21–25, 2026",
    description: "Volunteer at the Veterans Plaza information booth, help with setup, teardown, and monitor support during the Memorial Day commemoration.",
    page: "VolunteerForm",
    dashboardPage: "Dashboard",
    icon: "🇺🇸",
  },
  {
    name: "Veterans Plaza Heroes Family Picnic 2026",
    dates: "Summer Date TBD",
    description: "Join us for our Heroes Family Picnic! Help with food service, games, setup, and teardown. This is a fun, family-friendly event celebrating our veterans.",
    page: "VolunteerFormPicknic",
    dashboardPage: "DashboardPicknic",
    icon: "🍔",
  }
];

export default function Home() {
  const [vpncId, setVpncId] = useState('');
  const [lastName, setLastName] = useState('');
  const [vevents, setVevents] = useState([]);

  useEffect(() => {
    base44.entities.VEvent.list().then(setVevents);
  }, []);

  const events = EVENT_CONFIG.map(cfg => {
    const dbEvent = vevents.find(e => e.name === cfg.name);
    return {
      ...cfg,
      active: dbEvent ? dbEvent.status === 'active' : false,
      dates: dbEvent?.start_date
        ? (dbEvent.end_date && dbEvent.end_date !== dbEvent.start_date
            ? `${dbEvent.start_date} – ${dbEvent.end_date}`
            : dbEvent.start_date)
        : cfg.dates,
      event_time: dbEvent?.event_time || null,
    };
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);
  const [contactSending, setContactSending] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotFirstName, setForgotFirstName] = useState('');
  const [forgotLastName, setForgotLastName] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [foundVpncId, setFoundVpncId] = useState('');
  const navigate = useNavigate();

  const handlePortalLogin = async (e) => {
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
    navigate(createPageUrl('VolunteerPortal') + `?id=${id}`);
    setLoading(false);
  };

  const handleContact = async (e) => {
    e.preventDefault();
    setContactSending(true);
    await base44.functions.invoke('sendContactEmail', {
      name: contactName,
      email: contactEmail,
      message: contactMessage,
    });
    setContactSent(true);
    setContactSending(false);
  };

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

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-950 text-white">
        <div className="max-w-4xl mx-auto px-4 py-14 text-center">
          <div className="flex items-center justify-center mb-4">
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699a645257284733dfa8992c/d32011a4d_VPNC_Logo_F.png" alt="Veterans Plaza of Northern Colorado" className="w-28 h-28 md:w-32 md:h-32 drop-shadow-lg" />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight">Veterans Plaza <span className="block text-4xl md:text-5xl mt-1">of Northern Colorado</span></h1>
          <p className="text-blue-300 text-base mt-1 font-light">Volunteer Program</p>
          <p className="text-blue-200 text-sm mt-3 font-semibold tracking-wide">Honor • Support • Educate</p>
          <p className="text-blue-300 text-base mt-2 max-w-xl mx-auto">
            Honor those who served by giving your time. Choose an event below to sign up or manage your reservation.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-10">

        {/* ── Workflow Section ── */}
        <section>
          <h2 className="text-3xl font-bold text-slate-900 mb-6 text-center">How It Works</h2>
          <p className="text-center text-slate-600 mb-8 max-w-2xl mx-auto">
            It's easy to get started. Follow these simple steps to become a volunteer and honor those who served.
          </p>
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="bg-white rounded-2xl border-2 border-blue-200 shadow-lg p-6 text-center">
                <div className="text-4xl font-bold text-blue-900 mb-3">1</div>
                <h3 className="font-bold text-slate-800 mb-2">Choose an Event</h3>
                <p className="text-sm text-slate-600">Browse available volunteer opportunities below and select the event you'd like to support.</p>
              </div>
              <div className="bg-white rounded-2xl border-2 border-blue-200 shadow-lg p-6 text-center">
                <div className="text-4xl font-bold text-blue-900 mb-3">2</div>
                <h3 className="font-bold text-slate-800 mb-2">Sign Up</h3>
                <p className="text-sm text-slate-600">Fill out the volunteer form with your information and select the shifts that work for you.</p>
              </div>
              <div className="bg-white rounded-2xl border-2 border-blue-200 shadow-lg p-6 text-center">
                <div className="text-4xl font-bold text-blue-900 mb-3">3</div>
                <h3 className="font-bold text-slate-800 mb-2">Receive ID</h3>
                <p className="text-sm text-slate-600">We'll email you a confirmation with your Volunteer ID and shift details.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:max-w-md md:mx-auto">
              <div className="bg-white rounded-2xl border-2 border-blue-200 shadow-lg p-6 text-center">
                <div className="text-4xl font-bold text-blue-900 mb-3">4</div>
                <h3 className="font-bold text-slate-800 mb-2">Check In</h3>
                <p className="text-sm text-slate-600">On event day, check in at the registration booth or use the mobile check-in link.</p>
              </div>
              <div className="bg-white rounded-2xl border-2 border-blue-200 shadow-lg p-6 text-center">
                <div className="text-4xl font-bold text-blue-900 mb-3">5</div>
                <h3 className="font-bold text-slate-800 mb-2">Volunteer</h3>
                <p className="text-sm text-slate-600">Help honor our veterans! Complete your shifts and make a meaningful impact.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Events Section ── */}
        <section className="bg-red-50 border-2 border-blue-600 rounded-2xl p-6 shadow-[0_0_24px_4px_rgba(37,99,235,0.25)]">
          <h2 className="text-3xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <CalendarDays className="w-7 h-7 text-blue-800" /> Upcoming Volunteer Events
          </h2>
          <div className="grid gap-5 sm:grid-cols-1">
            {events.map(ev => (
             <div key={ev.name} className={`bg-white rounded-2xl border-2 border-red-600 shadow-lg p-6 flex flex-col sm:flex-row sm:items-center gap-5 transition-all ${ev.active ? 'hover:shadow-xl opacity-100' : 'opacity-50'}`}>
                <div className={`text-5xl shrink-0 ${!ev.active ? 'grayscale' : ''}`}>{ev.icon}</div>
                <div className="flex-1">
                  <h3 className={`text-xl font-bold ${ev.active ? 'text-slate-800' : 'text-slate-500'}`}>{ev.name}</h3>
                  <p className={`text-sm font-semibold mt-0.5 ${ev.active ? 'text-blue-700' : 'text-slate-400'}`}>{ev.dates}{ev.event_time ? ` · ${ev.event_time}` : ''}</p>
                  <p className={`text-sm mt-2 ${ev.active ? 'text-slate-500' : 'text-slate-400'}`}>{ev.description}</p>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  {ev.active ? (
                    <>
                      <Link
                        to={createPageUrl(ev.page)}
                        className="flex items-center justify-center gap-2 bg-blue-900 hover:bg-blue-800 text-white font-bold px-5 py-3 rounded-xl transition-colors text-sm whitespace-nowrap"
                      >
                        ✋ Sign Up
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                      <Link
                        to={createPageUrl(ev.dashboardPage)}
                        className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm whitespace-nowrap"
                      >
                        📋 Volunteer Dashboard
                      </Link>
                    </>
                  ) : (
                    <>
                      <button disabled className="flex items-center justify-center gap-2 bg-slate-300 text-slate-500 font-bold px-5 py-3 rounded-xl text-sm whitespace-nowrap cursor-not-allowed">
                        ✋ Sign Up
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <button disabled className="flex items-center justify-center gap-2 bg-slate-200 text-slate-400 font-semibold px-5 py-2.5 rounded-xl text-sm whitespace-nowrap cursor-not-allowed">
                        📋 Volunteer Dashboard
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>



        {/* ── Portal Login Section ── */}
        <section className="flex flex-col items-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <LogIn className="w-7 h-7 text-blue-800" /> Access Your Volunteer Portal
          </h2>
          <div className="bg-white rounded-2xl border-2 border-red-600 shadow-lg p-6 w-full max-w-md">
            <p className="text-sm text-slate-500 mb-1">Already signed up? Enter your Volunteer ID and last name to view or manage your shifts.</p>
            <p className="text-xs text-slate-400 mb-5">Your ID looks like: <span className="font-mono font-semibold text-slate-600">VPNC-1234</span> — it was emailed to you.</p>
            <form onSubmit={handlePortalLogin} className="space-y-3">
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
              <input
                type="text"
                placeholder="Last Name (case sensitive)"
                value={lastName}
                onChange={e => setLastName(e.target.value)}
                required
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {error && <p className="text-red-600 text-sm font-medium">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-900 hover:bg-blue-800 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl transition-colors text-base"
              >
                {loading ? 'Signing in...' : '🔑 Go to My Portal'}
              </button>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-colors text-base"
              >
                🔍 Forgot your VPNC Number?
              </button>
            </form>
          </div>

          {/* Forgot VPNC Modal */}
          {showForgotModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
              <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm max-h-[90vh] overflow-y-auto">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Retrieve Your VPNC Number</h3>
                {foundVpncId ? (
                  <div className="text-center py-6">
                    <div className="text-4xl mb-4">✅</div>
                    <p className="text-sm text-slate-600 mb-3">Your Volunteer ID:</p>
                    <div className="bg-blue-50 border-2 border-blue-200 rounded-xl px-4 py-4 mb-6">
                      <p className="text-2xl font-bold font-mono text-blue-900">{foundVpncId}</p>
                    </div>
                    <p className="text-xs text-slate-400 mb-4">Use this ID to sign in to your volunteer portal.</p>
                    <button
                      onClick={async () => {
                        const id = `VPNC-${foundVpncId.replace(/[^0-9]/g, '')}`;
                        setVpncId(foundVpncId.replace(/[^0-9]/g, ''));
                        setLastName(forgotLastName);
                        resetForgotModal();
                        // Auto-login
                        await new Promise(resolve => setTimeout(resolve, 100));
                        const formEvent = new Event('submit', { bubbles: true });
                        document.querySelector('form')?.dispatchEvent(formEvent);
                      }}
                      className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
                    >
                      Log In Now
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
        </section>

        {/* ── Check-In Section ── */}
        <section className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl border-2 border-emerald-300 shadow-sm p-6 flex flex-col items-center gap-6">
          <div className="text-center flex-1 w-full">
            <div className="flex items-center justify-center gap-2 mb-2">
              <CheckSquare className="w-6 h-6 text-emerald-700" />
              <h2 className="text-xl font-bold text-emerald-900">Volunteer Check-In</h2>
            </div>
            <p className="text-emerald-800 text-sm mb-4">Already here for your shift? Check in using this kiosk or scan the QR code with your phone.</p>
            <Link to={createPageUrl('CheckIn')}
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl transition-colors text-base">
              ✅ Go to Check-In
            </Link>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Link to={createPageUrl('CheckIn')} className="p-3 bg-white border-2 border-emerald-200 rounded-xl hover:shadow-lg transition-shadow">
              <QRCodeSVG
                value={`${window.location.origin}${window.location.pathname.replace(/\/[^/]*$/, '')}/#/CheckIn`}
                size={130}
                bgColor="#ffffff"
                fgColor="#065f46"
                level="M"
              />
            </Link>
            <p className="text-xs text-emerald-600 font-medium">Scan to check in on your phone</p>
          </div>
        </section>

        {/* ── Contact Section ── */}
        <section id="contact" className="flex flex-col items-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Mail className="w-7 h-7 text-blue-800" /> Contact Veterans Plaza
          </h2>
          <div className="bg-white rounded-2xl border-2 border-red-600 shadow-lg p-6 w-full max-w-md">
            {contactSent ? (
              <div className="text-center py-6">
                <div className="text-4xl mb-3">✅</div>
                <p className="text-lg font-bold text-slate-800">Message Sent!</p>
                <p className="text-sm text-slate-500 mt-1">We'll get back to you as soon as possible.</p>
                <button onClick={() => setContactSent(false)} className="mt-4 text-sm text-blue-700 hover:underline">Send another message</button>
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-500 mb-4">
                  Have a question or need assistance? Send a message to our volunteer coordinator at <a href="mailto:volunteer@veteransplazanoco.org" className="text-blue-700 hover:underline font-medium">volunteer@veteransplazanoco.org</a>.
                </p>
                <form onSubmit={handleContact} className="space-y-3">
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={contactName}
                    onChange={e => setContactName(e.target.value)}
                    required
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="email"
                    placeholder="Your Email"
                    value={contactEmail}
                    onChange={e => setContactEmail(e.target.value)}
                    required
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <textarea
                    placeholder="Your message..."
                    value={contactMessage}
                    onChange={e => setContactMessage(e.target.value)}
                    required
                    rows={4}
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                  <button
                    type="submit"
                    disabled={contactSending}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl transition-colors text-base"
                  >
                    {contactSending ? 'Sending...' : '✉️ Send Message'}
                  </button>
                </form>
              </>
            )}
          </div>
        </section>

        {/* ── Sponsors Section ── */}
        <SponsorsSection />

      </div>

      <footer className="border-t border-slate-200 bg-slate-50 mt-12">
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="text-slate-700">
              <p className="font-semibold text-slate-900 mb-1">Location</p>
              <p>2626 Horsetooth Rd</p>
              <p>Fort Collins, CO</p>
            </div>
            <div className="text-slate-700">
              <p className="font-semibold text-slate-900 mb-1">Contact</p>
              <a href="mailto:volunteer@veteransplazanoco.org" className="text-blue-700 hover:underline">volunteer@veteransplazanoco.org</a>
            </div>
            <div className="flex flex-col gap-2">
              <Link to={createPageUrl('CheckIn')} className="text-xs text-slate-600 hover:text-slate-900 border border-slate-300 px-3 py-1.5 rounded-lg hover:bg-white transition-colors text-center">
                ✅ Volunteer Check-In
              </Link>
              <Link to={createPageUrl('AdminHome')} className="text-xs text-slate-600 hover:text-slate-900 border border-slate-300 px-3 py-1.5 rounded-lg hover:bg-white transition-colors text-center">
                🔐 Admin Login
              </Link>
            </div>
          </div>
          <div className="border-t border-slate-200 pt-4 text-center text-xs text-slate-500">
            Veterans Plaza Volunteer Program © 2026
          </div>
        </div>
      </footer>
    </div>
  );
}
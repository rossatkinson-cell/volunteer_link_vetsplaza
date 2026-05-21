import React from 'react';

const sponsors = [
  {
    name: "Freddy's Frozen Custard & Steakburgers",
    logo: "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699a645257284733dfa8992c/7ba845ced_FreddyLogo500x500px.png"
  },
  {
    name: "High Plains SCUBA",
    logo: "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699a645257284733dfa8992c/c230caabd_hps-logo-500x500-1.png"
  },
  {
    name: "SCHEELS Colorado",
    logo: "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/699a645257284733dfa8992c/6b3b5244a_ScheelsColoradoLogo.png"
  }
];

export default function SponsorsSection() {
  return (
    <section className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-8">
      <h2 className="text-center text-sm font-bold uppercase tracking-widest text-slate-400 mb-8">
        Thank You to Our Sponsors
      </h2>
      <div className="flex flex-wrap items-center justify-center gap-12">
        {sponsors.map(s => (
          <div key={s.name} className="flex items-center justify-center">
            <img
              src={s.logo}
              alt={s.name}
              title={s.name}
              className="h-40 w-auto object-contain transition-all duration-300 hover:scale-105"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
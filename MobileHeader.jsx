import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Menu, X, Home, Users, UserCheck, Shield, Mail, Calendar } from 'lucide-react';

export default function MobileHeader() {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { label: 'Home', path: 'Home', icon: Home },
    { label: 'Dashboard', path: 'Dashboard', icon: Users },
    { label: 'Check In', path: 'CheckIn', icon: UserCheck },
    { label: 'Admin', path: 'AdminHome', icon: Shield },
  ];

  return (
    <>
      <div className="md:hidden fixed top-0 left-0 right-0 bg-slate-900 text-white p-3 z-50 flex items-center justify-between">
        <h1 className="font-bold text-sm">Veterans Plaza</h1>
        <button onClick={() => setIsOpen(!isOpen)} className="p-2 hover:bg-slate-800 rounded-lg">
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {isOpen && (
        <div className="md:hidden fixed top-14 left-0 right-0 bg-slate-800 text-white z-40 p-3 space-y-2 max-h-96 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={createPageUrl(item.path)}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-700 transition-colors"
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
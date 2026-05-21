import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Home, Users, UserCheck, Shield, ChevronDown, Calendar, Mail, Calendar as CalendarIcon, Menu, X } from 'lucide-react';

const navItems = [
  {
    label: 'Home',
    path: 'Home',
    icon: Home,
  },
  {
    label: 'Upcoming Events',
    path: 'UpcomingEvents',
    icon: CalendarIcon,
    children: [
      { label: 'Memorial Day Weekend 2026', path: 'VolunteerForm', eventName: 'Memorial Day Weekend 2026' },
      { label: 'Heroes Family Picnic 2026', path: 'VolunteerFormPicknic', eventName: 'Veterans Plaza Heroes Family Picnic 2026' }
    ]
  },
  { label: 'Volunteer Profile', path: 'VolunteerPortal', icon: UserCheck },
  { label: 'Volunteer Check-in', path: 'CheckIn', icon: Calendar },
  { label: 'Contact Veterans Plaza', path: 'Home', hash: '#contact', icon: Mail },
  { label: 'Admin Portal', path: 'AdminHome', icon: Shield }
];

export default function Sidebar({ currentPageName }) {
  const [expandedItems, setExpandedItems] = useState({});
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [eventStatus, setEventStatus] = useState({});
  const location = useLocation();

  useEffect(() => {
    base44.entities.VEvent.list().then(events => {
      const status = {};
      events.forEach(event => {
        status[event.name] = event.status === 'active';
      });
      setEventStatus(status);
    });
  }, []);

  const toggleExpanded = (label) => {
    setExpandedItems(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const setHovered = (label, isHovered) => {
    if (isHovered) {
      setExpandedItems(prev => ({ ...prev, [label]: true }));
    }
  };

  const handleNavClick = (path, hash) => {
    if (hash) {
      setTimeout(() => {
        const element = document.querySelector(hash);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    }
  };

  return (
    <div className={`bg-slate-900/95 text-white min-h-screen p-3 flex flex-col gap-2 overflow-y-auto fixed left-0 top-0 bottom-0 transition-all duration-300 z-50 backdrop-blur-sm ${isCollapsed ? 'w-20' : 'w-56'}`}>
      <div className="flex items-center justify-between mb-6">
        {!isCollapsed && <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-3 py-2">Navigation</h2>}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="ml-auto p-2 hover:bg-slate-800 rounded-lg transition-colors"
          title={isCollapsed ? 'Expand' : 'Collapse'}
        >
          {isCollapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
        </button>
      </div>
      <nav className="space-y-1 flex-1 overflow-y-auto">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = currentPageName === item.path;
          const isExpanded = expandedItems[item.label];

          if (item.children) {
            return (
              <div 
                key={item.label}
                onMouseEnter={() => setHovered(item.label, true)}
                onMouseLeave={() => setHovered(item.label, false)}
              >
                <Link
                   to={createPageUrl(item.path) + (item.hash || '')}
                   onClick={() => handleNavClick(item.path, item.hash)}
                   className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors text-sm font-medium ${
                     isActive
                       ? 'bg-blue-600 text-white'
                       : 'text-slate-300 hover:bg-slate-800'
                   }`}
                   title={isCollapsed ? item.label : ''}
                 >
                   <Icon className="w-4 h-4" />
                   {!isCollapsed && (
                     <>
                       <span className="flex-1 text-left">{item.label}</span>
                       <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                     </>
                   )}
                 </Link>
                 {!isCollapsed && isExpanded && (
                   <div className="ml-4 mt-1 space-y-1 border-l border-slate-700 pl-3">
                     {item.children.map((child, idx) => {
                       const isDisabled = child.eventName && !eventStatus[child.eventName];
                       return (
                         <Link
                           key={idx}
                           to={isDisabled ? '#' : createPageUrl(child.path) + (child.hash || '')}
                           onClick={(e) => { if (isDisabled) e.preventDefault(); else handleNavClick(child.path, child.hash); }}
                           className={`block px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                             isDisabled
                               ? 'text-slate-500 cursor-not-allowed opacity-50'
                               : 'text-slate-400 hover:text-white hover:bg-slate-800'
                           }`}
                         >
                           {child.label}
                         </Link>
                       );
                     })}
                   </div>
                 )}
              </div>
            );
          }

          if (item.url) {
            return (
              <a
                key={item.label}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors text-sm font-medium text-slate-300 hover:bg-slate-800"
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </a>
            );
          }

          return (
            <Link
              key={item.label}
              to={createPageUrl(item.path) + (item.hash || '')}
              onClick={() => handleNavClick(item.path, item.hash)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors text-sm font-medium ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
              title={isCollapsed ? item.label : ''}
            >
              <Icon className="w-4 h-4" />
              {!isCollapsed && item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-700 pt-3">
        <a
          href="https://veteransplazanoco.org/event-manager"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors text-sm font-medium text-slate-300 hover:bg-slate-800 w-full"
          title={isCollapsed ? 'Plaza Events Page' : ''}
        >
          <CalendarIcon className="w-4 h-4" />
          {!isCollapsed && 'Plaza Events Page'}
        </a>
      </div>
    </div>
  );
}
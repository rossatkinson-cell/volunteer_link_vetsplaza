import React from 'react';
import Sidebar from '@/components/Sidebar';
import MobileHeader from '@/components/MobileHeader';

export default function Layout({ children, currentPageName }) {
  return (
    <div className="min-h-screen">
      <MobileHeader />
      <div className="hidden md:block">
        <Sidebar currentPageName={currentPageName} />
      </div>
      <div className="md:ml-56 overflow-y-auto min-h-screen pt-14 md:pt-0">
        {children}
      </div>
    </div>
  );
}
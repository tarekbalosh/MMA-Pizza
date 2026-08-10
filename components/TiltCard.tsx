'use client';
import React from 'react';

export default function TiltCard({ children, className = '', innerClassName = '' }: { children: React.ReactNode, className?: string, innerClassName?: string }) {
  return (
    <div style={{ perspective: '1000px' }} className={`w-full h-full ${className}`}>
      <div className="relative w-full h-full group transition-transform duration-500 ease-out hover:-translate-y-0.5 hover:shadow-2xl">
        <div className={`w-full h-full relative overflow-hidden rounded-md border border-[#E5E5E5] group-hover:border-[#A52A2A]/40 bg-white card-shadow transition-all duration-500 ${innerClassName}`}>
          <div className="pointer-events-none absolute inset-0 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.2)_0%,transparent_70%)]" />
          {children}
        </div>
      </div>
    </div>
  );
}

'use client';
import React from 'react';

export default function TiltCard({
  children,
  className = '',
  innerClassName = ''
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  return (
    <div style={{ perspective: '1000px' }} className={`w-full h-full ${className}`}>
      <div className="relative w-full h-full group transition-transform duration-500 ease-out hover:-translate-y-0.5 hover:shadow-2xl">
        <div
          className={`w-full h-full relative overflow-hidden rounded-2xl border border-[#FFF6E9]/10 group-hover:border-[#FF6A13]/40 bg-[#272220] card-shadow transition-all duration-500 ${innerClassName}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

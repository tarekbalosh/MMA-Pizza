'use client';
import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate } from 'motion/react';

export default function TiltCard({ children, className = '', innerClassName = '' }: { children: React.ReactNode, className?: string, innerClassName?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  
  // Mouse position normalized 0 to 1 for the glare
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  
  // Mouse position normalized -0.5 to 0.5 for the rotation
  const rotX = useMotionValue(0);
  const rotY = useMotionValue(0);

  // Smooth physics for premium feel
  const springConfig = { damping: 25, stiffness: 150, mass: 0.5 };
  
  const rotateXSpring = useSpring(rotX, springConfig);
  const rotateYSpring = useSpring(rotY, springConfig);
  const smoothMouseX = useSpring(mouseX, springConfig);
  const smoothMouseY = useSpring(mouseY, springConfig);
  
  // Map movement to ±5 degrees rotation
  const rotateX = useTransform(rotateYSpring, [-0.5, 0.5], [5, -5]); 
  const rotateY = useTransform(rotateXSpring, [-0.5, 0.5], [-5, 5]); 

  // Specular reflection / glare using motion template
  const background = useMotionTemplate`radial-gradient(circle at ${useTransform(smoothMouseX, v => v * 100)}% ${useTransform(smoothMouseY, v => v * 100)}%, rgba(255,255,255,0.2) 0%, transparent 70%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    
    // Normalized position 0 to 1
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    
    mouseX.set(x);
    mouseY.set(y);
    
    // For rotation (-0.5 to 0.5)
    rotX.set(x - 0.5);
    rotY.set(y - 0.5);
  };

  const handleMouseLeave = () => {
    // Reset to center smoothly
    rotX.set(0);
    rotY.set(0);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <div style={{ perspective: '1000px' }} className={`w-full h-full ${className}`}>
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative w-full h-full group"
      >
        <div className={`w-full h-full relative overflow-hidden rounded-md border border-[#E5E5E5] group-hover:border-[#A52A2A]/40 bg-white card-shadow group-hover:shadow-2xl group-hover:shadow-[#A52A2A]/5 transition-all duration-500 ${innerClassName}`}>
          {/* Specular glare layer */}
          <motion.div 
            className="pointer-events-none absolute inset-0 z-50 mix-blend-overlay opacity-0 group-hover:opacity-100 transition-opacity duration-700"
            style={{ background }}
          />
          {children}
        </div>
      </motion.div>
    </div>
  );
}

'use client';

import React from 'react';
import { motion } from 'motion/react';
import Image, { ImageProps } from 'next/image';

interface ImageHoverProps extends Omit<ImageProps, 'src' | 'alt' | 'fill'> {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
}

export default function ImageHover({ 
  src, 
  alt, 
  className = '', 
  imageClassName = '', 
  ...props 
}: ImageHoverProps) {
  return (
    <motion.div 
      className={`relative overflow-hidden w-full h-full ${className}`}
      whileHover="hover"
      initial="initial"
    >
      <motion.div
        className="w-full h-full relative origin-center"
        variants={{
          initial: { 
            scale: 1, 
            y: 0,
            x: 0
          },
          hover: { 
            scale: 1.04, // Slight depth zoom
            // Floating noise effect mimicking liquid/ambient sway
            y: [0, -3, 0, 3, 0], 
            x: [0, 2, -2, 0],
            transition: { 
              scale: { duration: 0.8, ease: [0.25, 1, 0.5, 1] },
              y: { repeat: Infinity, duration: 6, ease: "easeInOut" },
              x: { repeat: Infinity, duration: 8, ease: "easeInOut" }
            }
          }
        }}
      >
        <Image 
          src={src} 
          alt={alt} 
          fill 
          className={`object-cover ${imageClassName}`} 
          referrerPolicy="no-referrer"
          {...props} 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent pointer-events-none" />
      </motion.div>
    </motion.div>
  );
}

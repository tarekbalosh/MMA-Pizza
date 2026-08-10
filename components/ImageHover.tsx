'use client';

import React from 'react';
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
    <div className={`relative overflow-hidden w-full h-full ${className} group`}>
      <div className="w-full h-full relative origin-center transition-transform duration-500 ease-out group-hover:scale-[1.04]">
        <Image 
          src={src} 
          alt={alt} 
          fill 
          className={`object-cover ${imageClassName}`} 
          referrerPolicy="no-referrer"
          {...props} 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent pointer-events-none" />
      </div>
    </div>
  );
}

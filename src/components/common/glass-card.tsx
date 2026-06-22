'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  animate?: boolean;
  hoverEffect?: boolean;
  onClick?: () => void;
}

export default function GlassCard({
  children,
  className,
  animate = true,
  hoverEffect = true,
  onClick
}: GlassCardProps) {
  const Component = animate ? motion.div : 'div';
  
  const motionProps = animate ? {
    initial: { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-20px' },
    transition: { duration: 0.4, ease: 'easeOut' },
    ...(hoverEffect && {
      whileHover: { 
        y: -4, 
        borderColor: 'rgba(255, 255, 255, 0.15)',
        boxShadow: '0 12px 30px -10px rgba(99, 102, 241, 0.12)' 
      }
    })
  } : {};

  return (
    <Component
      onClick={onClick}
      className={cn(
        'glassmorphism rounded-2xl p-6 transition-all duration-300',
        onClick && 'cursor-pointer',
        className
      )}
      {...motionProps}
    >
      {children}
    </Component>
  );
}

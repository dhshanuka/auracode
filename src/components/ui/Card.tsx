import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  glowColor?: 'purple' | 'cyan' | 'pink' | 'none';
  interactive?: boolean;
}

export default function Card({
  children,
  className = '',
  glowColor = 'none',
  interactive = true,
  ...props
}: CardProps) {
  const glowStyles = {
    purple: 'hover:border-brand-purple/40 hover:shadow-[0_0_30px_rgba(139,92,246,0.2)]',
    cyan: 'hover:border-brand-cyan/40 hover:shadow-[0_0_30px_rgba(6,182,212,0.2)]',
    pink: 'hover:border-brand-pink/40 hover:shadow-[0_0_30px_rgba(217,70,239,0.2)]',
    none: '',
  };

  return (
    <div
      className={`
        glass-card 
        ${interactive ? 'glass-card-hover cursor-pointer' : ''} 
        ${glowColor !== 'none' && interactive ? glowStyles[glowColor] : ''} 
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}

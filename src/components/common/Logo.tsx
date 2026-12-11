import React from 'react';
import { Link } from 'react-router-dom';

interface LogoProps {
  to?: string;
  inverted?: boolean;
  className?: string;
}

/** Wordmark: a simple path glyph ("by way") + name. No gradients. */
export const Logo: React.FC<LogoProps> = ({ to = '/', inverted = false, className = '' }) => (
  <Link to={to} className={`flex items-center gap-2.5 ${className}`} aria-label="Byway home">
    <span
      className={`grid h-9 w-9 place-items-center rounded-xl ${inverted ? 'bg-white text-ink-950' : 'bg-ink-950 text-white'}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <path d="M5 19c0-6 4-7 7-7s7-1 7-7" />
        <circle cx="5" cy="19" r="1.6" fill="currentColor" stroke="none" />
        <circle cx="19" cy="5" r="1.6" className="text-brand-400" fill="currentColor" stroke="none" />
      </svg>
    </span>
    <span className={`font-display text-xl font-extrabold tracking-tight ${inverted ? 'text-white' : 'text-ink-950'}`}>
      Byway
    </span>
  </Link>
);

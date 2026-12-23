import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => (
  <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
    <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amx-cyan/25 via-amx-indigo/25 to-amx-emerald/20 border border-amx-cyan/40 shadow-[0_0_24px_rgba(34,211,238,0.18)]">
      <svg
        width="22"
        height="22"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="amxWaveGrad" x1="2" y1="22" x2="26" y2="6" gradientUnits="userSpaceOnUse">
            <stop stopColor="#22D3EE" />
            <stop offset="0.55" stopColor="#6366F1" />
            <stop offset="1" stopColor="#10B981" />
          </linearGradient>
        </defs>
        <path
          d="M3 18.5C6.5 18.5 7.5 8 11 8C14.5 8 15 20 18.5 20C21.5 20 22.5 12 25 10.5"
          stroke="url(#amxWaveGrad)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="11" cy="8" r="2" fill="#22D3EE" />
        <circle cx="25" cy="10.5" r="2" fill="#10B981" />
      </svg>
    </div>
    {!compact && (
      <div className="flex flex-col leading-none">
        <span className="font-display text-[17px] font-bold tracking-tight text-amx-text">
          AMXWAVE <span className="amx-gradient-text">AI</span>
        </span>
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-amx-muted mt-0.5">
          Engineering OS
        </span>
      </div>
    )}
  </div>
);

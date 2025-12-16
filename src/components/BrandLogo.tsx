// src/components/BrandLogo.tsx
import React from 'react';

interface BrandLogoProps {
    variant?: 'dark' | 'light';
    size?: 'sm' | 'md' | 'lg';
}

const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'dark', size = 'md' }) => {
    /* ===== LUXURY COLOR SYSTEM ===== */
    const gold = variant === 'dark' ? '#B08D3B' : '#E6C97A'; // Antique Gold
    const titleColor = variant === 'dark' ? 'text-zinc-900' : 'text-stone-50';
    const subTextColor = variant === 'dark' ? 'text-zinc-500' : 'text-stone-300';

    /* ===== SCALE SYSTEM ===== */
    const scales = {
        sm: { w: 40, h: 40, title: 'text-sm', sub: 'text-[7px]', gap: 'gap-1.5', track: 'tracking-[0.25em]' },
        md: { w: 60, h: 60, title: 'text-xl', sub: 'text-[9px]', gap: 'gap-2', track: 'tracking-[0.3em]' },
        lg: { w: 90, h: 90, title: 'text-4xl', sub: 'text-[11px]', gap: 'gap-3', track: 'tracking-[0.35em]' },
    };
    const s = scales[size];

    return (
        <div
            className={`flex flex-col items-center ${s.gap} select-none transition-all duration-500 
            hover:drop-shadow-[0_8px_25px_rgba(176,141,59,0.25)]`}
        >
            {/* ===== HERITAGE SHIELD CREST ===== */}
            <svg
                width={s.w}
                height={s.h}
                viewBox="0 0 100 120"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Shield outline */}
                <path
                    d="M20 15H80V70C80 90 50 105 50 105C50 105 20 90 20 70V15Z"
                    stroke={gold}
                    strokeWidth="1.5"
                    opacity="0.9"
                />

                {/* Crown minimal */}
                <path d="M35 28L50 18L65 28" stroke={gold} strokeWidth="1.5" strokeLinecap="round" />
                <line x1="35" y1="28" x2="65" y2="28" stroke={gold} strokeWidth="1" opacity="0.6" />

                {/* Monogram G */}
                <text
                    x="50"
                    y="68"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="36"
                    fontFamily="serif"
                    fill={gold}
                    style={{ fontWeight: 600 }}
                >
                    G
                </text>

                {/* Decorative dots */}
                <circle cx="50" cy="92" r="2" fill={gold} opacity="0.8" />
                <circle cx="42" cy="92" r="1.2" fill={gold} opacity="0.6" />
                <circle cx="58" cy="92" r="1.2" fill={gold} opacity="0.6" />
            </svg>

            {/* ===== BRAND TYPOGRAPHY ===== */}
            <div className="text-center -mt-1">
                <h1
                    className={`font-serif font-semibold ${s.title} ${titleColor} 
                    tracking-[0.12em] leading-none`}
                >
                    GRANDVIEW
                </h1>

                <div className="flex items-center justify-center gap-3 mt-2">
                    <span className="h-px w-4 bg-current opacity-30"></span>
                    <span
                        className={`font-sans uppercase ${s.sub} ${s.track} ${subTextColor}`}
                    >
                        LUXURY HOTEL
                    </span>
                    <span className="h-px w-4 bg-current opacity-30"></span>
                </div>
            </div>
        </div>
    );
};

export default BrandLogo;

// src/components/BrandLogo.tsx
import React from 'react';

interface BrandLogoProps {
    variant?: 'dark' | 'light';
    size?: 'sm' | 'md' | 'lg';
}

const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'dark', size = 'md' }) => {
    /* ===== LUXURY COLOR SYSTEM (Giữ nguyên màu vàng sang trọng cũ) ===== */
    // Bạn có thể thử màu vàng hồng (Rose Gold) nếu muốn hợp với tên Ruby hơn:
    // const gold = variant === 'dark' ? '#B76E79' : '#D4Af37';
    const gold = variant === 'dark' ? '#B08D3B' : '#E6C97A'; // Antique Gold cũ
    const titleColor = variant === 'dark' ? 'text-zinc-900' : 'text-white'; // Đổi stone-50 thành white cho sáng hơn
    const subTextColor = variant === 'dark' ? 'text-zinc-500' : 'text-zinc-300';

    /* ===== SCALE SYSTEM (Điều chỉnh tracking cho tên Ruby ngắn hơn) ===== */
    const scales = {
        sm: { w: 40, h: 48, title: 'text-lg', sub: 'text-[8px]', gap: 'gap-2', trackTitle: 'tracking-[0.2em]', trackSub: 'tracking-[0.3em]' },
        // Tăng kích thước chữ và tracking cho size MD và LG để trông bề thế hơn
        md: { w: 65, h: 75, title: 'text-3xl', sub: 'text-[10px]', gap: 'gap-3', trackTitle: 'tracking-[0.25em]', trackSub: 'tracking-[0.4em]' },
        lg: { w: 95, h: 110, title: 'text-5xl', sub: 'text-[12px]', gap: 'gap-4', trackTitle: 'tracking-[0.3em]', trackSub: 'tracking-[0.5em]' },
    };
    const s = scales[size];

    return (
        <div
            className={`flex flex-col items-center ${s.gap} select-none transition-all duration-500 group`}
        >
            {/* ===== THE RUBY CREST ICON ===== */}
            {/* Thêm hiệu ứng hover phát sáng nhẹ màu vàng */}
            <div className="relative transition-transform duration-500 group-hover:-translate-y-1 drop-shadow-[0_4px_10px_rgba(176,141,59,0.15)] group-hover:drop-shadow-[0_8px_20px_rgba(176,141,59,0.3)]">
                <svg
                    width={s.w}
                    height={s.h}
                    viewBox="0 0 100 120"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    {/* 1. Outer Ornamental Shield Frame */}
                    <path
                        d="M50 5C25 15 15 35 15 60C15 85 35 100 50 115C65 100 85 85 85 60C85 35 75 15 50 5Z"
                        stroke={gold}
                        strokeWidth="2"
                        fill="none"
                        className="transition-all duration-500 group-hover:stroke-[2.5]"
                    />

                    {/* 2. Inner Gem Facet Shape (Hình khối đá quý bên trong) */}
                    <path
                        d="M50 30 L70 45 L60 80 L40 80 L30 45 L50 30Z"
                        stroke={gold}
                        strokeWidth="1"
                        opacity="0.5"
                        fill={variant === 'dark' ? '#B08D3B' : '#FFFFFF'}
                        fillOpacity="0.05"
                    />
                     {/* Các đường cắt giác mờ bên trong viên đá */}
                     <path d="M30 45 L70 45 M40 80 L60 80 M50 30 L50 45 M50 80 L50 115" stroke={gold} strokeWidth="0.5" opacity="0.3" />


                    {/* 3. Elegant Crown (Vương miện tinh xảo hơn) */}
                    <path
                        d="M35 22 L42 12 L50 18 L58 12 L65 22"
                        stroke={gold}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    {/* Đỉnh vương miện */}
                    <circle cx="42" cy="10" r="1.5" fill={gold} />
                    <circle cx="58" cy="10" r="1.5" fill={gold} />
                    <circle cx="50" cy="16" r="1.5" fill={gold} />

                    {/* 4. Monogram R (Chữ R lồng) */}
                    {/* Lưu ý: Để đẹp nhất, bạn nên dùng một font serif cao cấp (ví dụ: Cinzel Decorative, Playfair Display) trong CSS global của bạn */}
                    <text
                        x="50"
                        y="65"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize="42"
                        fontFamily="serif" // Ưu tiên font có chân sang trọng
                        fill={gold}
                        style={{ fontWeight: 500, textShadow: `0 2px 4px ${variant === 'dark' ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)'}` }}
                    >
                        R
                    </text>
                </svg>
            </div>

            {/* ===== BRAND TYPOGRAPHY ===== */}
            <div className="text-center">
                <h1
                    // Sử dụng tracking rộng hơn cho tên ngắn "RUBY"
                    className={`font-serif font-bold ${s.title} ${titleColor} ${s.trackTitle} leading-tight transition-colors duration-300`}
                >
                    RUBY
                </h1>

                <div className={`flex items-center justify-center gap-3 mt-1 ${subTextColor} transition-colors duration-300`}>
                    <span className="h-px w-3 bg-current opacity-40"></span>
                    <span
                        className={`font-sans uppercase ${s.sub} ${s.trackSub} font-medium`}
                    >
                        LUXURY HOTEL
                    </span>
                    <span className="h-px w-3 bg-current opacity-40"></span>
                </div>
            </div>
        </div>
    );
};

export default BrandLogo;
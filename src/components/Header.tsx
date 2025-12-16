// src/components/Header.tsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, LogOut, User, Menu, X } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import BrandLogo from './BrandLogo';

const Header: React.FC = () => {
    const navigate = useNavigate();
    const { isAuthenticated, user, logout } = useAuthStore();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const scrollToSearch = () => {
        const searchWidget = document.getElementById('search-widget');
        if (searchWidget) {
            searchWidget.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
            navigate('/');
            setTimeout(() => {
                document.getElementById('search-widget')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);
        }
    };

    return (
        // GIẢM PADDING: py-5 -> py-2 để header mỏng hơn
        <header className="fixed top-0 left-0 right-0 z-[100] bg-white/95 backdrop-blur-sm border-b border-stone-100 transition-all duration-500 py-2">
            <div className="w-full px-6 md:px-12 relative flex justify-between items-center">

                {/* --- LEFT: LOGO (Dùng size SM cho gọn) --- */}
                <div className="z-20 flex-shrink-0">
                    <Link to="/" className="group block transform hover:scale-105 transition duration-500">
                        {/* Đổi từ size="md" sang size="sm" */}
                        <BrandLogo variant="dark" size="sm" />
                    </Link>
                </div>

                {/* --- CENTER: NAVIGATION --- */}
                <nav className="hidden xl:flex absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 items-center space-x-8">
                    {['Accommodations', 'Dining', 'Wellness', 'Events'].map((item, index) => (
                        <Link
                            key={index}
                            to="/"
                            // Font chữ giữ nguyên độ sang trọng nhưng gọn gàng
                            className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-800 hover:text-amber-700 transition-colors duration-300 relative group"
                        >
                            {item}
                            <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-amber-700 transition-all duration-300 group-hover:w-full"></span>
                        </Link>
                    ))}
                    <Link
                        to="/booking-lookup"
                        className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-800 hover:text-amber-700 transition-colors duration-300 relative group"
                    >
                        Find Reservation
                        <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-amber-700 transition-all duration-300 group-hover:w-full"></span>
                    </Link>
                </nav>

                {/* --- RIGHT: ACTIONS --- */}
                <div className="z-20 flex items-center space-x-4 flex-shrink-0">
                    {/* Admin / User Icon - Thu nhỏ size: w-8 h-8 */}
                    {isAuthenticated && user ? (
                        <div className="flex items-center gap-2">
                            <Link
                                to={user.role === 'manager' ? '/manager' : '/staff'}
                                className="w-8 h-8 rounded-full bg-amber-700 text-white flex items-center justify-center hover:bg-zinc-900 transition shadow-md"
                                title="Dashboard"
                            >
                                <User className="w-3.5 h-3.5" />
                            </Link>
                            <button onClick={handleLogout} className="w-8 h-8 rounded-full bg-stone-100 text-zinc-400 flex items-center justify-center hover:bg-red-600 hover:text-white transition">
                                <LogOut className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    ) : (
                        <Link
                            to="/login"
                            className="hidden md:flex items-center justify-center w-8 h-8 rounded-full border border-stone-200 text-zinc-400 hover:border-amber-700 hover:text-amber-700 transition group"
                            title="Staff Access"
                        >
                            <Lock className="w-3 h-3" />
                        </Link>
                    )}

                    {/* Book Now Button - Thu nhỏ padding: px-6 py-2 */}
                    <button
                        onClick={scrollToSearch}
                        className="hidden sm:block px-6 py-2 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-amber-700 transition duration-500 shadow-md"
                    >
                        Book Now
                    </button>

                    {/* Mobile Menu Toggle */}
                    <button
                        className="xl:hidden text-zinc-900"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 top-[70px] bg-white/98 backdrop-blur-xl z-40 flex flex-col items-center justify-center space-y-8 animate-fade-in border-t border-stone-100">
                    <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="text-xl font-serif text-zinc-900 hover:text-amber-700 transition">Home</Link>
                    <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="text-xl font-serif text-zinc-900 hover:text-amber-700 transition">Accommodations</Link>
                    <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="text-xl font-serif text-zinc-900 hover:text-amber-700 transition">Dining</Link>
                    <button onClick={() => { scrollToSearch(); setIsMobileMenuOpen(false); }} className="text-xl font-serif text-amber-700">Book Now</button>
                    {!isAuthenticated && (
                        <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mt-8">
                            Staff Login
                        </Link>
                    )}
                </div>
            )}
        </header>
    );
};

export default Header;
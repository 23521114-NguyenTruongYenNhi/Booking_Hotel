// src/pages/StaffDashboard.tsx
import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LogOut, ClipboardList, BedDouble, Bell, ArrowRight } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

const StaffDashboard: React.FC = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    // FORCE ENGLISH ROLE DISPLAY
    // Dù database có lưu là 'staff' hay 'nhân viên', hiển thị ra luôn là tiếng Anh
    const displayRole = user?.role === 'manager' ? 'General Manager' : 'Front Desk';

    // Component Card chức năng
    const ActionCard = ({ to, icon: Icon, title, desc, colorClass }: any) => (
        <Link to={to} className="group bg-white p-8 rounded-[2px] shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-stone-100 hover:shadow-lg transition-all duration-500 hover:-translate-y-1">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-6 transition-colors ${colorClass}`}>
                <Icon className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-serif text-zinc-900 mb-3 group-hover:text-amber-700 transition">{title}</h3>
            <p className="text-sm text-zinc-500 font-light leading-relaxed mb-6 h-10">{desc}</p>
            <div className="flex items-center text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 group-hover:text-zinc-900 transition">
                Access <ArrowRight className="w-3 h-3 ml-2" />
            </div>
        </Link>
    );

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900">
            {/* --- TOP BAR --- */}
            <header className="bg-white border-b border-stone-200 px-8 py-4 flex justify-between items-center sticky top-0 z-50">
                <div className="flex items-center gap-4">
                    <Link to="/staff"><BrandLogo variant="dark" size="sm" /></Link>
                    <div className="h-8 w-px bg-stone-200"></div>
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400">Staff Portal</span>
                </div>
                <div className="flex items-center gap-6">
                    <div className="text-right hidden sm:block">
                        <p className="text-xs font-bold uppercase tracking-wide text-zinc-900">{user?.fullName}</p>
                        {/* Hiển thị Role đã được ép sang Tiếng Anh */}
                        <p className="text-[10px] text-amber-600 font-bold uppercase tracking-widest">{displayRole}</p>
                    </div>
                    <button onClick={handleLogout} className="flex items-center text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-red-600 transition">
                        <LogOut className="w-4 h-4 mr-2" /> Logout
                    </button>
                </div>
            </header>

            {/* --- MAIN CONTENT --- */}
            <main className="max-w-7xl mx-auto px-6 py-16">
                <div className="mb-16">
                    <h1 className="text-4xl md:text-5xl font-serif text-zinc-900 mb-4">Good Morning, {user?.fullName.split(' ').pop()}.</h1>
                    <p className="text-zinc-500 font-light">Ready to provide exceptional service today.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <ActionCard
                        to="/staff/reservations"
                        icon={ClipboardList}
                        title="Reservations"
                        desc="Manage bookings, check-ins, and walk-in guests."
                        colorClass="bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white"
                    />
                    <ActionCard
                        to="/staff/rooms"
                        icon={BedDouble}
                        title="Room Status"
                        desc="View room availability and housekeeping status."
                        colorClass="bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white"
                    />
                    <ActionCard
                        to="/staff/services"
                        icon={Bell}
                        title="Concierge"
                        desc="Handle guest requests and special amenities."
                        colorClass="bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white"
                    />
                </div>

                {/* Switch to Manager (If applicable) */}
                {user?.role === 'manager' && (
                    <div className="mt-16 text-center border-t border-stone-200 pt-8">
                        <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-4">Administrative Access</p>
                        <Link to="/manager" className="inline-flex items-center px-8 py-3 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-amber-700 transition">
                            Switch to Manager Dashboard
                        </Link>
                    </div>
                )}
            </main>
        </div>
    );
};

export default StaffDashboard;
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

import {
    LayoutDashboard, Search, Clock, Calendar,
    RefreshCcw, LogIn, LogOut as LogOutIcon, AlertTriangle,
    ArrowRight, BedDouble, Bell, Phone, Mail, Moon, UserCircle, CheckCircle, User,
    CalendarDays, CreditCard, Tag, Info // Thêm Info vào đây
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { api } from '../api';
import BrandLogo from '../components/BrandLogo';

const StaffDashboard: React.FC = () => {
    const { logout, user } = useAuthStore();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [rooms, setRooms] = useState<any[]>([]);
    const [reservations, setReservations] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            const [roomsRes, reservationsRes] = await Promise.all([
                api.getAllRooms(),
                api.getReservations()
            ]);
            setRooms(Array.isArray(roomsRes) ? roomsRes : (roomsRes?.rooms || []));
            setReservations(reservationsRes?.bookings || reservationsRes?.reservations || (Array.isArray(reservationsRes) ? reservationsRes : []));
        } catch (error) { console.error("Sync Error:", error); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);

    const todayStr = new Date().toISOString().split('T')[0];
    const stats = {
        arrivals: reservations.filter(r => r.status === 'confirmed' && r.checkInDate?.startsWith(todayStr)).length,
        inHouse: rooms.filter(r => r.status === 'occupied').length,
        available: rooms.filter(r => r.status === 'available').length
    };

    const handleAction = async (id: string, action: 'checkin' | 'checkout') => {
        if (!window.confirm(`Proceed with ${action.toUpperCase()}?`)) return;
        try {
            if (action === 'checkin') await api.checkIn(id);
            else await api.checkOut(id);
            fetchData();
        } catch (err) { alert("Action failed."); }
    };

    const filteredReservations = reservations.filter(res => {
        const term = searchTerm.toLowerCase();
        return (res.fullName?.toLowerCase().includes(term) || res.bookingCode?.toLowerCase().includes(term));
    });

    return (
        <div className="h-screen bg-[#F8F9FA] flex font-sans text-zinc-900 overflow-hidden">
     {/* SIDEBAR TỔNG THỂ: Giữ nguyên style, thu nhỏ nút Back và ẩn thanh cuộn */}
<aside className="w-72 bg-zinc-950 text-white flex flex-col h-screen sticky top-0 z-50 shadow-2xl flex-shrink-0 border-r border-white/5">
    <div className="p-8 border-b border-white/5 flex justify-center bg-black/20">
        <BrandLogo variant="light" size="sm" />
    </div>

    {/* CHỈ GIỮ LẠI 1 THẺ NAV VỚI CLASS no-scrollbar */}
    <nav className="flex-grow px-4 py-8 space-y-1.5 mt-2 text-left overflow-y-auto no-scrollbar">
        
        {/* NÚT QUAY LẠI - ĐÃ THU NHỎ TINH TẾ */}
        {user?.role === 'manager' && (
            <div className="mb-6 px-2">
                <button 
                    onClick={() => navigate('/manager')}
                    className="w-full flex items-center px-3 py-2 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-sm group hover:bg-amber-500 hover:text-zinc-950 transition-all duration-300"
                >
                    <div className="flex-shrink-0 mr-3">
                        <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                    </div>
                    <span className="text-[8px] font-black uppercase tracking-[0.1em]">
                        Back to Manager Dashboard
                    </span>
                </button>
                <div className="h-px bg-white/5 mt-6 w-full"></div>
            </div>
        )}

        <p className="px-6 text-[9px] font-bold uppercase tracking-[0.4em] text-zinc-600 mb-6 italic">Operations Center</p>
        
        <NavItem icon={LayoutDashboard} label="Dashboard" active={window.location.pathname === '/staff'} onClick={() => navigate('/staff')} />
        <NavItem icon={Calendar} label="Reservation Management" active={window.location.pathname === '/staff/reservations'} onClick={() => navigate('/staff/reservations')} />
        <NavItem icon={BedDouble} label="Room Management" active={window.location.pathname === '/staff/rooms'} onClick={() => navigate('/staff/rooms')} />
        <NavItem icon={Bell} label="Service Console" active={window.location.pathname === '/staff/services'} onClick={() => navigate('/staff/services')} />

        {/* ẨN MAINTENANCE REPORT NẾU LÀ MANAGER */}
        {user?.role !== 'manager' && (
            <NavItem 
                icon={AlertTriangle} 
                label="Maintenance Report" 
                active={window.location.pathname === '/staff/maintenance'} 
                onClick={() => navigate('/staff/maintenance')} 
                color="text-rose-400" 
            />
        )}
    </nav>

    {/* User Info & Sign Out Section */}
    <div className="p-6 bg-black/40 border-t border-white/5 space-y-4">
        <div className="flex items-center gap-3 px-2 text-left">
            <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center border border-amber-500/30 flex-shrink-0">
                <User className="w-4 h-4 text-amber-500" />
            </div>
            <div className="overflow-hidden">
                <p className="text-[10px] font-bold text-white uppercase tracking-wider truncate">
                    {user?.fullName || 'User'}
                </p>
                <p className="text-[8px] text-zinc-500 uppercase tracking-[0.2em]">
                    {user?.role === 'manager' ? 'General Manager' : 'Front Desk Agent'}
                </p>
            </div>
        </div>
        <button onClick={logout} className="w-full py-3 text-[10px] font-bold uppercase bg-rose-600/10 text-rose-500 hover:bg-rose-600 hover:text-white transition-all rounded-sm border border-rose-600/20 shadow-lg active:scale-95">
            Sign Out
        </button>
    </div>
</aside>

            <main className="flex-grow p-10 xl:p-12 overflow-y-auto">
                <header className="flex justify-between items-end mb-10 pb-6 border-b border-stone-200">
                    <div className="text-left">
                        <h1 className="text-3xl font-serif text-zinc-900 italic tracking-tight leading-none">Operations Dashboard</h1>
                        <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-zinc-400 mt-2">Real-Time Property Management System</p>
                    </div>
                    <div className="flex items-center gap-4">
                         <div className="text-right mr-4 hidden xl:block">
                            <p className="text-[9px] font-black text-zinc-400 uppercase">Current Session</p>
                            <p className="text-xs font-bold text-zinc-900 uppercase">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                        </div>
                        <button onClick={fetchData} className="p-3 bg-white border border-stone-200 rounded-xl shadow-sm hover:shadow-lg transition-all"><RefreshCcw className={`w-4 h-4 text-zinc-400 ${loading ? 'animate-spin' : ''}`} /></button>
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                    <StatCard icon={LogIn} label="Arrivals Today" value={stats.arrivals} accent="border-amber-400" />
                    <StatCard icon={User} label="In-House Guests" value={stats.inHouse} accent="border-indigo-600" />
                    <StatCard icon={CheckCircle} label="Available Keys" value={stats.available} highlight accent="border-emerald-500" />
                </div>

                {/* --- GUEST ACTIVITY LOG NÂNG CẤP --- */}
                <div className="bg-white border border-stone-200 rounded-2xl shadow-xl overflow-hidden transition-all">
                    <div className="p-8 border-b border-stone-100 flex flex-col lg:flex-row justify-between lg:items-center gap-6 bg-white">
                        <div className="space-y-1">
                            <h2 className="text-[12px] font-black uppercase tracking-[0.4em] text-zinc-900 flex items-center gap-3">
                                <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>
                                Live Guest Manifest
                            </h2>
                            <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-widest ml-5">Monitoring current & upcoming stay cycles</p>
                        </div>
                        <div className="relative group">
                            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-300 group-focus-within:text-zinc-900 transition-colors" />
                            <input 
                                type="text" 
                                placeholder="SEARCH GUEST NAME, CODE OR ROOM..." 
                                className="pl-12 pr-6 py-3 bg-zinc-50 border border-zinc-100 text-[10px] font-bold uppercase rounded-xl w-full lg:w-96 shadow-inner outline-none focus:bg-white focus:border-zinc-900 transition-all" 
                                value={searchTerm} 
                                onChange={(e) => setSearchTerm(e.target.value)} 
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-zinc-50/50 text-zinc-400 text-[9px] font-black uppercase tracking-[0.2em] border-b border-stone-100">
                                    <th className="p-6 pl-8">Accommodation</th>
                                    <th className="p-6">Guest Profile</th>
                                    <th className="p-6">Stay Schedule</th>
                                    <th className="p-6 text-center">Status</th>
                                    <th className="p-6 text-right pr-8">Operations</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-50">
                                {filteredReservations.slice(0, 15).map(res => (
                                    <tr key={res.id} className="hover:bg-zinc-50/50 transition-colors group">
                                        {/* Cột Phòng & Code */}
                                        <td className="p-6 pl-8">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 flex flex-col items-center justify-center bg-zinc-900 text-amber-400 rounded-xl shadow-lg font-serif font-bold text-sm ring-4 ring-zinc-50">
                                                    {res.room?.roomNumber || '—'}
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-zinc-900 uppercase tracking-tighter">{res.room?.roomType?.name || 'Standard Unit'}</p>
                                                    <span className="text-[9px] font-mono font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded mt-1 inline-block">#{res.bookingCode}</span>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Cột Thông tin khách & Giá */}
                                        <td className="p-6">
                                            <p className="font-black text-zinc-900 uppercase text-[12px] tracking-tight">{res.fullName}</p>
                                            <div className="flex flex-col gap-1 mt-1.5">
                                                <div className="flex items-center gap-2 text-[10px] text-zinc-400 font-medium">
                                                    <Phone className="w-3 h-3" /> {res.customer?.phone || 'N/A'}
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px] text-emerald-600 font-bold uppercase italic">
                                                    <CreditCard className="w-3 h-3" /> {Number(res.totalPrice).toLocaleString()} ₫
                                                </div>
                                            </div>
                                        </td>

                                        {/* Cột Lịch trình */}
                                        <td className="p-6">
                                            <div className="space-y-1.5">
                                                <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-600 uppercase tracking-tighter">
                                                    <LogIn className="w-3 h-3 text-emerald-500" /> {new Date(res.checkInDate).toLocaleDateString('en-GB')}
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-600 uppercase tracking-tighter">
                                                    <LogOutIcon className="w-3 h-3 text-rose-500" /> {new Date(res.checkOutDate).toLocaleDateString('en-GB')}
                                                </div>
                                            </div>
                                        </td>

                                        {/* Cột Trạng thái */}
                                        <td className="p-6 text-center">
                                            <StatusBadge status={res.status} />
                                        </td>

                                        {/* Cột Hành động */}
                                        <td className="p-6 text-right pr-8">
                                            <div className="flex justify-end gap-2">
                                                {res.status === 'confirmed' && (
                                                    <button 
                                                        onClick={() => handleAction(res.id, 'checkin')} 
                                                        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-[9px] font-black uppercase rounded-lg shadow-lg hover:bg-emerald-700 hover:-translate-y-0.5 transition-all active:translate-y-0"
                                                    >
                                                        <LogIn className="w-3 h-3" /> Check In
                                                    </button>
                                                )}
                                                {res.status === 'checked_in' && (
                                                    <button 
                                                        onClick={() => handleAction(res.id, 'checkout')} 
                                                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-[9px] font-black uppercase rounded-lg shadow-lg hover:bg-indigo-700 hover:-translate-y-0.5 transition-all active:translate-y-0"
                                                    >
                                                        <LogOutIcon className="w-3 h-3" /> Check Out
                                                    </button>
                                                )}
                                                <button className="p-2 bg-zinc-100 text-zinc-400 rounded-lg hover:bg-zinc-200 transition-colors">
                                                    <Info className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {filteredReservations.length === 0 && (
                        <div className="p-20 text-center flex flex-col items-center justify-center bg-zinc-50/30">
                            <Search className="w-12 h-12 text-zinc-200 mb-4" />
                            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.3em]">No matching guest records found</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

// --- HELPER COMPONENTS ---

const StatusBadge = ({ status }: { status: string }) => {
    const config: any = {
        confirmed: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-100', label: 'Confirmed' },
        checked_in: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-100', label: 'In-House' },
        checked_out: { bg: 'bg-zinc-100', text: 'text-zinc-500', border: 'border-zinc-200', label: 'Completed' },
        pending: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100', label: 'Pending' },
        cancelled: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-100', label: 'Cancelled' },
    };

    const { bg, text, border, label } = config[status] || config.pending;

    return (
        <span className={`px-3 py-1 text-[9px] font-black uppercase tracking-widest border rounded-full ${bg} ${text} ${border}`}>
            {label}
        </span>
    );
};

const NavItem = ({ icon: Icon, label, active = false, onClick, color = "text-zinc-500" }: any) => (
    <button 
        onClick={onClick} 
        // Dùng items-start để icon và chữ luôn căn lề đỉnh (không bị nhảy khi chữ xuống dòng)
        className={`w-full flex items-start px-6 py-4 rounded-sm text-[10px] font-bold uppercase tracking-[0.2em] transition-all group relative ${
            active ? 'bg-white/5 text-amber-500 shadow-xl' : `hover:bg-white/5 hover:text-white ${color}`
        }`}
    >
        {/* mt-0.5 giúp icon ngang hàng hoàn hảo với dòng chữ đầu tiên */}
        <div className="flex-shrink-0 w-6 flex justify-center mr-4 mt-0.5">
            <Icon className={`w-4 h-4 transition-colors ${active ? 'text-amber-500' : 'text-zinc-500 group-hover:text-white'}`} />
        </div>
        
        {/* - Bỏ whitespace-nowrap để cho phép xuống dòng.
           - max-w-[120px] ép chữ dài như "Reservation Management" xuống dòng.
           - break-words đảm bảo ngắt dòng đúng chỗ.
        */}
        <span className="leading-relaxed text-left flex-grow break-words max-w-[120px]">
            {label}
        </span>

        {active && (
            <div className="absolute right-0 top-0 bottom-0 w-1 bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"></div>
        )}
    </button>
);

const StatCard = ({ icon: Icon, label, value, highlight = false, accent }: any) => (
    <div className={`p-8 bg-white shadow-sm border border-stone-100 rounded-2xl border-t-4 transition-all hover:shadow-2xl hover:-translate-y-1 cursor-default ${accent}`}>
        <div className="flex justify-between items-start">
            <div className="p-3 bg-zinc-50 rounded-xl">
                <Icon className={`w-5 h-5 ${highlight ? 'text-zinc-900' : 'text-zinc-400'}`} />
            </div>
            <span className="text-[10px] font-black text-zinc-300 uppercase tracking-widest">Real-Time</span>
        </div>
        <p className="text-5xl font-serif font-black text-zinc-900 mt-6 leading-none tracking-tighter">{value}</p>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400 mt-4">{label}</p>
    </div>
);

export default StaffDashboard;
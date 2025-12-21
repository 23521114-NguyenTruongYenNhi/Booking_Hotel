import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, XCircle } from 'lucide-react';

import {
    LayoutDashboard, Calendar, BedDouble, AlertTriangle,
    Bell, RefreshCcw, Search, Sparkles, CheckSquare, Square,
    MessageSquare, CheckCircle2, Phone, Clock, User, Info
} from 'lucide-react';
import { api } from '../api';
import BrandLogo from '../components/BrandLogo';
import { useAuthStore } from '../store/authStore';

const ServiceConsole: React.FC = () => {
    const navigate = useNavigate();
    const { logout, user } = useAuthStore();
    const [reservations, setReservations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'services' | 'requests'>('services');
    
    // State để lưu danh sách các dịch vụ đã được nhân viên bấm "Xác nhận cung cấp"
    const [fulfilledItems, setFulfilledItems] = useState<string[]>([]);
    // State để lưu danh sách các request bị từ chối
    const [rejectedItems, setRejectedItems] = useState<string[]>([]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await api.getReservations();
            const data = res?.bookings || (Array.isArray(res) ? res : []);
            
            const activeData = data.filter((bk: any) => bk.status === 'confirmed' || bk.status === 'checked_in');
            setReservations(activeData);
        } catch (error) {
            console.error("Service sync error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const toggleFulfillment = (id: string) => {
        setFulfilledItems(prev => 
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
        // Nếu đã fulfill thì bỏ reject
        setRejectedItems(prev => prev.filter(item => item !== id));
    };

    const toggleRejection = (id: string) => {
        setRejectedItems(prev => 
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
        // Nếu đã reject thì bỏ fulfill
        setFulfilledItems(prev => prev.filter(item => item !== id));
    };

    const bookedServices = reservations.filter(res => res.services && res.services.length > 0);
    const requestsList = reservations.filter(res => res.specialRequests && res.specialRequests.trim() !== "");

    return (
        <div className="h-screen bg-[#F4F5F7] flex font-sans text-zinc-900 overflow-hidden">
            {/* SIDEBAR */}
            <aside className="w-72 bg-zinc-950 text-white flex flex-col h-screen sticky top-0 z-50 shadow-2xl flex-shrink-0 border-r border-white/5">
                <div className="p-8 border-b border-white/5 flex justify-center bg-black/20">
                    <BrandLogo variant="light" size="sm" />
                </div>

                <nav className="flex-grow px-4 py-8 space-y-1.5 mt-2 text-left overflow-y-auto no-scrollbar">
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

            {/* MAIN CONTENT */}
            <main className="flex-grow p-10 xl:p-14 overflow-y-auto h-full bg-[#FDFDFD]">
                <header className="flex justify-between items-end mb-10 pb-6 border-b border-zinc-100">
                    <div className="text-left">
                        <h1 className="text-3xl font-serif text-zinc-900 italic tracking-tight leading-none">Service Console</h1>
                        <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-zinc-400 mt-2">Guest Fulfillment & Special Protocol</p>
                    </div>
                    <button onClick={fetchData} className="p-3 bg-white border border-stone-200 rounded-none hover:shadow-xl transition-all"><RefreshCcw className={`w-4 h-4 text-zinc-400 ${loading ? 'animate-spin' : ''}`} /></button>
                </header>

                <div className="flex gap-1 mb-8 bg-zinc-100 p-1 rounded-none w-fit shadow-inner border border-zinc-200">
                    <button onClick={() => setActiveTab('services')} className={`px-10 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'services' ? 'bg-zinc-900 text-white shadow-xl' : 'text-zinc-400 hover:text-zinc-600'}`}>
                        Booked Services ({bookedServices.length})
                    </button>
                    <button onClick={() => setActiveTab('requests')} className={`px-10 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'requests' ? 'bg-zinc-900 text-white shadow-xl' : 'text-zinc-400 hover:text-zinc-600'}`}>
                        Special Requests ({requestsList.length})
                    </button>
                </div>

                <div className="bg-white border border-stone-200 rounded-none shadow-2xl overflow-hidden min-h-[600px]">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-[#FAF9F6] text-zinc-400 text-[9px] font-bold uppercase tracking-[0.3em] border-b border-stone-100">
                            <tr>
                                <th className="p-8">Unit & Ref</th>
                                <th className="p-8">Guest Identity</th>
                                <th className="p-8">Provision Details</th>
                                <th className="p-8">Schedule</th>
                                <th className="p-8 text-right">Protocol</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 text-xs uppercase tracking-tighter font-medium">
                            {activeTab === 'services' ? (
                                bookedServices.length === 0 ? <EmptyState /> : bookedServices.map(res => (
                                    <tr key={res.id} className="hover:bg-zinc-50/50 transition-colors group">
                                        <td className="p-8">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-zinc-900 text-white w-10 h-10 flex items-center justify-center font-serif font-black text-lg border border-zinc-800">
                                                    {res.room?.roomNumber || '—'}
                                                </div>
                                                <span className="font-mono font-bold text-amber-600 text-[10px]">#{res.bookingCode}</span>
                                            </div>
                                        </td>
                                        <td className="p-8">
                                            <p className="font-black text-zinc-900 text-[11px] mb-1">{res.fullName || res.customer?.fullName}</p>
                                            <div className="flex items-center gap-1.5 text-zinc-400"><Phone className="w-3 h-3" /><span className="text-[9px] font-bold">{res.phone || res.customer?.phone}</span></div>
                                        </td>
                                        <td className="p-8">
                                            <div className="flex flex-wrap gap-2">
                                                {res.services?.map((s: any) => (
                                                    <span key={s.id} className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-stone-200 text-zinc-700 text-[9px] font-black shadow-sm group-hover:border-amber-300">
                                                        <Sparkles className="w-3 h-3 text-amber-500" /> {s.name}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="p-8 text-[10px] font-black text-zinc-500">
                                            {new Date(res.checkInDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })} — {new Date(res.checkOutDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                        </td>
                                        <td className="p-8 text-right">
                                            <button onClick={() => toggleFulfillment(res.id)} className={`px-5 py-2 inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-widest border transition-all ${fulfilledItems.includes(res.id) ? 'bg-emerald-500 text-white border-emerald-500 shadow-emerald-200 shadow-lg' : 'bg-white text-zinc-400 border-zinc-200 hover:border-zinc-900 hover:text-zinc-900'}`}>
                                                {fulfilledItems.includes(res.id) ? <><CheckSquare className="w-3.5 h-3.5" /> Provided</> : <><Square className="w-3.5 h-3.5" /> Mark Provided</>}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                requestsList.length === 0 ? <EmptyState /> : requestsList.map(res => (
                                    <tr key={res.id} className="hover:bg-zinc-50/50 transition-colors group">
                                        <td className="p-8">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-zinc-900 text-white w-10 h-10 flex items-center justify-center font-serif font-black text-lg border border-zinc-800">{res.room?.roomNumber || '—'}</div>
                                                <span className="font-mono font-bold text-amber-600 text-[10px]">#{res.bookingCode}</span>
                                            </div>
                                        </td>
                                        <td className="p-8">
                                            <p className="font-black text-zinc-900 text-[11px] mb-1">{res.fullName}</p>
                                            <p className="text-[8px] text-zinc-400 font-bold tracking-widest">VERIFIED GUEST</p>
                                        </td>
                                        <td className="p-8">
                                            <div className="max-w-md bg-amber-50/40 border-l-2 border-amber-500 p-4 shadow-inner">
                                                <div className="flex gap-3 text-zinc-800 text-left">
                                                    <MessageSquare className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                                                    <p className="text-[11px] font-bold italic normal-case tracking-normal leading-relaxed">"{res.specialRequests}"</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-8 text-[10px] font-black text-zinc-500">STAYING UNTIL: {new Date(res.checkOutDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</td>
                                        <td className="p-8 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button 
                                                    onClick={() => toggleRejection(res.id + '_req')} 
                                                    className={`px-4 py-2 inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-widest border transition-all ${rejectedItems.includes(res.id + '_req') ? 'bg-rose-600 text-white border-rose-600 shadow-rose-200 shadow-lg' : 'bg-white text-rose-500 border-rose-100 hover:border-rose-600 hover:text-rose-600'}`}
                                                >
                                                    <XCircle className="w-3.5 h-3.5" /> {rejectedItems.includes(res.id + '_req') ? 'Rejected' : 'Reject'}
                                                </button>
                                                <button 
                                                    onClick={() => toggleFulfillment(res.id + '_req')} 
                                                    className={`px-5 py-2 inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-widest border transition-all ${fulfilledItems.includes(res.id + '_req') ? 'bg-indigo-600 text-white border-indigo-600 shadow-indigo-200 shadow-lg' : 'bg-white text-zinc-400 border-zinc-200 hover:border-zinc-900 hover:text-zinc-900'}`}
                                                >
                                                    {fulfilledItems.includes(res.id + '_req') ? 'Fulfilled' : 'Acknowledge'}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
};

const EmptyState = () => (
    <tr><td colSpan={5} className="p-40 text-center opacity-20"><Info className="w-12 h-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase tracking-[0.5em]">No active provisioning data available</p></td></tr>
);

const NavItem = ({ icon: Icon, label, active = false, onClick, color = "text-zinc-500" }: any) => (
    <button 
        onClick={onClick} 
        className={`w-full flex items-start px-6 py-4 rounded-sm text-[10px] font-bold uppercase tracking-[0.2em] transition-all group relative ${
            active ? 'bg-white/5 text-amber-500 shadow-xl' : `hover:bg-white/5 hover:text-white ${color}`
        }`}
    >
        <div className="flex-shrink-0 w-6 flex justify-center mr-4 mt-0.5">
            <Icon className={`w-4 h-4 transition-colors ${active ? 'text-amber-500' : 'text-zinc-500 group-hover:text-white'}`} />
        </div>
        
        <span className="leading-relaxed text-left flex-grow break-words max-w-[120px]">
            {label}
        </span>

        {active && (
            <div className="absolute right-0 top-0 bottom-0 w-1 bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"></div>
        )}
    </button>
);

export default ServiceConsole;
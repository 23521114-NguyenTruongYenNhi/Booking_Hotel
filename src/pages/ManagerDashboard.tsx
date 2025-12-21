import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { 
    LogOut, ArrowUpRight, CheckCircle2, RefreshCcw, 
    History, Tag, Users, BarChart3, Hotel, CalendarDays, Briefcase 
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { api } from '../api';

const ManagerDashboard: React.FC = () => {
    const navigate = useNavigate();
    const { logout, user } = useAuthStore();
    const [reports, setReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // Lấy dữ liệu báo cáo bảo trì từ hệ thống
    const fetchMaintenance = async () => {
        setLoading(true);
        try {
            const data = await api.getMaintenanceReports();
            setReports(Array.isArray(data) ? data : []);
        } catch (e) {
            setReports([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchMaintenance(); }, []);

    // Chỉ lọc ra những báo cáo đã được giải quyết (Resolved)
    const resolutionHistory = useMemo(() => 
        reports.filter(r => r.status === 'resolved'), [reports]
    );

    return (
        <div className="min-h-screen bg-[#FDFDFD] font-sans text-zinc-900 selection:bg-amber-100 no-scrollbar">
            {/* === DARK EXECUTIVE HEADER === */}
            <header className="bg-zinc-950 text-white px-10 py-5 flex justify-between items-center sticky top-0 z-50 shadow-xl">
                <div className="flex items-center gap-8 text-left">
                    <BrandLogo variant="light" size="sm" />
                    <div className="hidden md:block h-6 w-px bg-white/10"></div>
                    <div className="hidden md:flex flex-col">
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-amber-500 leading-none">Executive Suite</p>
                        <p className="text-[11px] text-zinc-500 font-medium mt-1.5 italic">Ruby Heritage Collection</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-6">
                    <div className="text-right hidden sm:block">
                        <p className="text-[10px] font-black uppercase tracking-widest">{user?.fullName || 'Administrator'}</p>
                        <p className="text-[9px] text-zinc-500 uppercase tracking-tighter">General Manager</p>
                    </div>
                    <button 
                        onClick={() => { logout(); navigate('/login'); }} 
                        className="p-2.5 hover:bg-rose-500/10 hover:text-rose-500 transition-all rounded-full border border-white/5"
                    >
                        <LogOut className="w-4 h-4" />
                    </button>
                </div>
            </header>

            <main className="max-w-[1400px] mx-auto px-10 py-20 animate-in fade-in duration-700">
                {/* === SECTION 1: ADMINISTRATIVE MODULES === */}
                <div className="text-left mb-16 border-l-4 border-amber-500 pl-8">
                    <h1 className="text-4xl md:text-5xl font-serif italic text-zinc-900 mb-2 tracking-tight">Executive Control</h1>
                    <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-zinc-400">Strategic Hotel Administration Panel</p>
                </div>

                {/* Grid layout adjusted for 6 modules to be symmetrical */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-24">
                    <QuickLink to="/staff/reservations" label="Front Office" sub="Operations Console" icon={Briefcase} />
                    <QuickLink to="/manager/staff" label="Human Resources" sub="Personnel & Rosters" icon={Users} />
                    <QuickLink to="/manager/reports" label="Business Intelligence" sub="Revenue Analytics" icon={BarChart3} />
                    <QuickLink to="/manager/pricing" label="Asset Inventory" sub="Yield Management" icon={Hotel} />
                    <QuickLink to="/manager/schedule" label="Shift Rostering" sub="Staff Attendance" icon={CalendarDays} />
                    
                    {/* NEW: Promotions Module linked to Marketing and Yield strategies */}
                    <QuickLink 
                        to="/manager/promotions" 
                        label="Marketing & Offers" 
                        sub="Promotional Campaigns" 
                        icon={Tag}
                        highlight
                    />
                </div>

                {/* === SECTION 2: RESOLUTION ARCHIVE (BẢNG LỊCH SỬ FORMAL) === */}
                <section className="space-y-8">
                    <div className="flex justify-between items-end border-b border-zinc-100 pb-4 text-left">
                        <div>
                            <h2 className="text-2xl font-serif italic text-zinc-900">Resolution Archive</h2>
                            <p className="text-[9px] font-black uppercase tracking-[0.4em] text-zinc-300 mt-2 flex items-center gap-2">
                                <History className="w-3 h-3" /> Historical Maintenance Registry
                            </p>
                        </div>
                        <button onClick={fetchMaintenance} className="p-2 text-zinc-400 hover:text-zinc-900 transition-colors">
                            <RefreshCcw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>

                    <div className="bg-white border border-zinc-100 shadow-sm overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-zinc-50 border-b border-zinc-100 text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400">
                                <tr>
                                    <th className="px-8 py-5">Asset Unit</th>
                                    <th className="px-8 py-5">Task Description</th>
                                    <th className="px-8 py-5">Completion Date</th>
                                    <th className="px-8 py-5 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-50 text-[11px] text-zinc-600">
                                {resolutionHistory.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="py-20 text-center italic text-zinc-300 tracking-[0.2em] uppercase font-bold">
                                            Registry Empty
                                        </td>
                                    </tr>
                                ) : resolutionHistory.slice(0, 10).map(report => (
                                    <tr key={report.id} className="hover:bg-zinc-50/50 transition-colors">
                                        <td className="px-8 py-6 font-black text-zinc-900 uppercase tracking-tighter">
                                            Room {report.room?.roomNumber || '—'}
                                        </td>
                                        <td className="px-8 py-6 italic font-light">
                                            "{report.issueDescription}"
                                        </td>
                                        <td className="px-8 py-6 font-mono text-zinc-400">
                                            {new Date(report.updatedAt || report.reportedAt).toLocaleDateString('en-GB')}
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span className="inline-flex items-center gap-1.5 text-emerald-600/70 font-black uppercase tracking-tighter italic">
                                                <CheckCircle2 className="w-3 h-3" /> Restored
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <footer className="mt-20 pt-8 border-t border-zinc-100 flex justify-between items-center text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-300">
                    <span>System Status: Operational</span>
                    <span>© 2025 Ruby Luxury Group</span>
                </footer>
            </main>
        </div>
    );
};

interface QuickLinkProps {
    to: string;
    label: string;
    sub: string;
    icon: any;
    highlight?: boolean;
}

const QuickLink = ({ to, label, sub, icon: Icon, highlight }: QuickLinkProps) => (
    <Link to={to} className={`group bg-white p-8 border ${highlight ? 'border-amber-100 bg-amber-50/30' : 'border-zinc-100'} hover:border-zinc-950 transition-all duration-500 relative overflow-hidden text-left flex flex-col justify-between min-h-[180px]`}>
        <div className="relative z-10">
            <div className="mb-4 text-zinc-300 group-hover:text-amber-600 transition-colors duration-300">
                <Icon className="w-5 h-5" />
            </div>
            <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-zinc-900 group-hover:text-amber-600 transition-colors mb-2 leading-none duration-300">{label}</h3>
            <p className="text-[9px] text-zinc-400 font-medium uppercase tracking-widest opacity-80 duration-300 group-hover:text-zinc-600">{sub}</p>
        </div>
        <div className="relative z-10 flex justify-end">
            <ArrowUpRight className="w-3.5 h-3.5 text-zinc-200 group-hover:text-zinc-900 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-500" />
        </div>
        <div className={`absolute bottom-0 left-0 h-0.5 w-0 ${highlight ? 'bg-amber-500' : 'bg-zinc-950'} group-hover:w-full transition-all duration-700 ease-out`}></div>
    </Link>
);

export default ManagerDashboard;
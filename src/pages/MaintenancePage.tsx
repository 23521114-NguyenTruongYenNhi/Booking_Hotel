import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    AlertTriangle, LayoutDashboard, Calendar, BedDouble, 
    Bell, User, Wrench, ShieldAlert, ClipboardList, 
    RefreshCcw, ArrowRight, Ban, CheckCircle2, Clock, History
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { api } from '../api';
import { useAuthStore } from '../store/authStore';

const MaintenancePage: React.FC = () => {
    const navigate = useNavigate();
    const { logout, user } = useAuthStore();
    const [rooms, setRooms] = useState<any[]>([]);
    const [reports, setReports] = useState<any[]>([]); // State lưu danh sách báo cáo
    const [loading, setLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(false);
    const [formData, setFormData] = useState({ roomId: '', description: '', priority: 'medium' });

    // --- LOGIC: FETCH DATA ---
    const loadData = async () => {
        setIsFetching(true);
        try {
            const [roomsRes, reportsRes] = await Promise.all([
                api.getAllRooms(),
                api.getMaintenanceReports() // Lấy danh sách báo cáo từ API
            ]);
            setRooms(Array.isArray(roomsRes) ? roomsRes : (roomsRes.rooms || []));
            setReports(reportsRes || []);
        } catch (err) {
            console.error("Data sync failure:", err);
        } finally {
            setIsFetching(false);
        }
    };

    useEffect(() => { loadData(); }, []);

    // --- LOGIC: SUBMISSION ---
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.roomId) return alert("Select a target unit.");
        
        setLoading(true);
        try {
            await api.reportMaintenance(formData);
            alert("SUCCESS: Maintenance record committed.");
            setFormData({ roomId: '', issueDescription: '', priority: 'medium' });
            loadData(); // Tải lại danh sách sau khi gửi
        } catch (error: any) { 
            alert(`ERROR: ${error.response?.data?.message || "Failed to commit."}`); 
        } finally { 
            setLoading(false); 
        }
    };

    return (
        <div className="h-screen bg-[#F8F9FA] flex font-sans text-zinc-900 overflow-hidden">
            
          {/* SIDEBAR: ĐÃ FIX LỖI TÔ VÀNG SAI TRANG */}
            <aside className="w-72 bg-zinc-950 text-white flex flex-col h-screen sticky top-0 z-50 shadow-2xl flex-shrink-0 border-r border-white/5">
                <div className="p-8 border-b border-white/5 flex justify-center bg-black/20">
                    <BrandLogo variant="light" size="sm" />
                </div>
                <nav className="flex-grow px-4 py-8 space-y-1.5 mt-2 text-left overflow-y-auto custom-scrollbar">
                    <p className="px-6 text-[9px] font-bold uppercase tracking-[0.4em] text-zinc-600 mb-6 italic">Operations Center</p>
                    <NavItem icon={LayoutDashboard} label="Dashboard" active={window.location.pathname === '/staff'} onClick={() => navigate('/staff')} />
                    <NavItem icon={Calendar} label="Reservation Management" active={window.location.pathname === '/staff/reservations'} onClick={() => navigate('/staff/reservations')} />
                    <NavItem icon={BedDouble} label="Room Management" active={window.location.pathname === '/staff/rooms'} onClick={() => navigate('/staff/rooms')} />
                    <NavItem icon={Bell} label="Service Console" active={window.location.pathname === '/staff/services'} onClick={() => navigate('/staff/services')} />
                    <NavItem icon={AlertTriangle} label="Maintenance Report" active={window.location.pathname === '/staff/maintenance'} onClick={() => navigate('/staff/maintenance')} color="text-rose-400" />
                </nav>
                <div className="p-6 bg-black/40 border-t border-white/5 space-y-4">
                    <div className="flex items-center gap-3 px-2">
                        <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center border border-amber-500/30 flex-shrink-0"><User className="w-4 h-4 text-amber-500" /></div>
                        <div className="overflow-hidden text-left"><p className="text-[10px] font-bold text-white uppercase tracking-wider truncate">{user?.fullName || 'Receptionist'}</p><p className="text-[8px] text-zinc-500 uppercase tracking-[0.2em]">Front Desk Agent</p></div>
                    </div>
                    <button onClick={logout} className="w-full py-3 text-[10px] font-bold uppercase bg-rose-600/10 text-rose-500 hover:bg-rose-600 hover:text-white transition-all rounded-sm border border-rose-600/20 shadow-lg active:scale-95">Sign Out</button>
                </div>
            </aside>

            {/* MAIN CONTENT AREA */}
            <main className="flex-grow h-screen overflow-y-auto p-12 xl:p-16 text-left bg-[#FDFDFD]">
                <header className="flex justify-between items-end mb-12 pb-8 border-b border-zinc-100">
                    <div className="flex items-center gap-4">
                        <div>
                <h1 className="text-3xl font-serif text-zinc-900 italic tracking-tight leading-none">Maintenance Report</h1>
                            <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-zinc-400 mt-2">Asset Integrity Protocol</p>
                        </div>
                    </div>
                    <button onClick={loadData} className="p-3 bg-white border border-zinc-200 rounded-none shadow-sm hover:bg-zinc-50 transition-all">
                        <RefreshCcw className={`w-4 h-4 text-zinc-400 ${isFetching ? 'animate-spin' : ''}`} />
                    </button>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 pb-20">
                    
                    {/* LEFT: REPORT FORM */}
                    <div className="space-y-10">
                        <div className="bg-rose-50 border border-rose-100 p-6 flex items-start gap-4">
                            <Ban className="w-6 h-6 text-rose-600 flex-shrink-0 mt-1" />
                            <p className="text-xs text-rose-700 font-medium leading-relaxed">Units currently <span className="font-bold">OCCUPIED</span> or in <span className="font-bold">MAINTENANCE</span> are restricted. Relocate guests before locking inventory.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="bg-white border-2 border-zinc-100 shadow-xl p-10 space-y-10 rounded-none">
                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-[0.3em]">Affected Unit</label>
                                <select required className="w-full p-5 border-2 border-zinc-100 bg-zinc-50 outline-none focus:border-zinc-900 font-bold uppercase text-xs rounded-none transition-all" value={formData.roomId} onChange={e => setFormData({ ...formData, roomId: e.target.value })}>
                                    <option value="">-- SELECT TARGET UNIT --</option>
                                    {rooms.filter(r => r.status !== 'occupied' && r.status !== 'maintenance').map(r => (
                                        <option key={r.id} value={r.id}>ROOM {r.roomNumber} — ({r.status.toUpperCase()})</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-[0.3em]">Priority Level</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['low', 'medium', 'high'].map(level => (
                                        <button key={level} type="button" onClick={() => setFormData({ ...formData, priority: level })} className={`py-3 text-[9px] font-black uppercase border-2 transition-all ${formData.priority === level ? 'bg-zinc-900 border-zinc-900 text-white shadow-lg' : 'bg-white border-zinc-100 text-zinc-400 hover:border-zinc-300'}`}>{level}</button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase text-zinc-400 tracking-[0.3em]">Issue Description</label>
                                <textarea required className="w-full p-6 bg-zinc-50 border-2 border-zinc-100 h-40 outline-none focus:border-zinc-900 text-sm italic rounded-none resize-none" placeholder="Describe the defect..." value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                            </div>

                            <button disabled={loading} className="w-full py-5 bg-zinc-900 text-white font-black uppercase text-[11px] tracking-[0.5em] shadow-xl hover:bg-rose-600 transition-all rounded-none">
                                {loading ? "COMMITTING..." : "COMMIT SERVICE RECORD"}
                            </button>
                        </form>
                    </div>

                    {/* RIGHT: RECENT REPORTS TABLE */}
                    <div className="space-y-8">
                        <div className="flex items-center gap-3 border-l-2 border-zinc-900 pl-4">
                            <History className="w-5 h-5 text-zinc-900" />
                            <h2 className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-900">Active Technical Records</h2>
                        </div>

                        <div className="bg-white border border-zinc-200 shadow-sm rounded-none overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-[#FAF9F6] border-b border-zinc-100 text-[9px] font-black uppercase tracking-widest text-zinc-400">
                                    <tr>
                                        <th className="p-5 pl-8">Unit</th>
                                        <th className="p-5">Issue Detail</th>
                                        <th className="p-5">Priority</th>
                                        <th className="p-5 text-right pr-8">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-50 text-[10px] font-bold uppercase tracking-tighter">
                                    {reports.length === 0 ? (
                                        <tr><td colSpan={4} className="p-20 text-center text-zinc-300 italic">No active reports found</td></tr>
                                    ) : (
                                        reports.map((report: any) => (
                                            <tr key={report.id} className="hover:bg-zinc-50/50 transition-colors">
                                                <td className="p-5 pl-8 text-zinc-900">ROOM {report.room?.roomNumber || '—'}</td>
                                                <td className="p-5">
                                                    <p className="line-clamp-1 italic normal-case font-medium text-zinc-500">{report.issueDescription}</p>
                                                    <div className="flex items-center gap-1 mt-1 text-[8px] text-zinc-400">
                                                        <Clock className="w-2.5 h-2.5" /> {new Date(report.reportedAt).toLocaleDateString()}
                                                    </div>
                                                </td>
                                                <td className="p-5">
                                                    <span className={`px-2 py-0.5 border ${
                                                        report.priority === 'high' ? 'border-rose-200 text-rose-600 bg-rose-50' : 
                                                        report.priority === 'medium' ? 'border-amber-200 text-amber-600 bg-amber-50' : 
                                                        'border-emerald-200 text-emerald-600 bg-emerald-50'
                                                    }`}>
                                                        {report.priority}
                                                    </span>
                                                </td>
                                                <td className="p-5 text-right pr-8">
                                                    <span className={`inline-flex items-center gap-1.5 ${report.status === 'resolved' ? 'text-emerald-600' : 'text-amber-500 animate-pulse'}`}>
                                                        {report.status === 'resolved' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <div className="w-1.5 h-1.5 rounded-full bg-current" />}
                                                        {report.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

// --- HELPER COMPONENTS ---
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

export default MaintenancePage;
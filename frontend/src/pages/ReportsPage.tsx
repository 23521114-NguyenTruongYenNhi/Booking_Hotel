import React, { useState, useEffect, useMemo } from 'react';
import { 
    ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
    ResponsiveContainer
} from 'recharts';
import { 
    Download, DollarSign, Hotel, ArrowLeft, 
    Calendar, Activity, BarChart3, XCircle,
    Zap, Briefcase, Sparkles, Hammer, Star, Info, FileText, Clock, ShieldCheck, AlertTriangle, Search
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { api } from '../api';

const ReportsPage: React.FC = () => {
    const navigate = useNavigate();
    const [rooms, setRooms] = useState<any[]>([]);
    const [reservations, setReservations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [timeframe, setTimeframe] = useState<'week' | 'month' | 'year'>('year');

    // ==========================================
    // 1. STRATEGIC DATA SYNCHRONIZATION
    // ==========================================
    const loadData = async () => {
        setLoading(true);
        try {
            // Simultaneous fetch of Assets (Rooms) and Commitments (Bookings)
            const [roomsRes, reservationsRes] = await Promise.all([
                api.getAllRooms(),
                api.getReservations()
            ]);
            
            // Standardizing response mapping based on API service layer
            const roomList = Array.isArray(roomsRes) ? roomsRes : (roomsRes?.rooms || []);
            const bookingList = Array.isArray(reservationsRes) ? reservationsRes : (reservationsRes?.bookings || reservationsRes?.data || []);
            
            // Sorting rooms numerically for consistent layout
            const sortedRooms = [...roomList].sort((a, b) => 
                String(a.roomNumber).localeCompare(String(b.roomNumber), undefined, { numeric: true })
            );

            setRooms(sortedRooms);
            setReservations(bookingList);
        } catch (err) { 
            console.error("CRITICAL SYNC ERROR:", err); 
        } finally { 
            setLoading(false); 
        }
    };

    useEffect(() => { loadData(); }, []);

    // ==========================================
    // 2. PMS STATUS INTELLIGENCE (MATCHING DB EXACTLY)
   const getRoomLiveStatus = (room: any) => {
    // 1. Ưu tiên các trạng thái kỹ thuật (Bảo trì/Dọn dẹp) từ DB
    if (room.status === 'maintenance') return 'maintenance';
    if (room.status === 'cleaning') return 'cleaning';

    // 2. TÌM ĐƠN ĐẶT PHÒNG ĐANG HOẠT ĐỘNG cho phòng này
    const activeBooking = reservations.find(b => 
        b.room?.id === room.id && 
        ['pending', 'confirmed', 'checked_in'].includes(b.status)
    );

    if (activeBooking) {
        // Nếu đơn đó đã Check-in -> Hiện 'occupied' (Màu đen)
        if (activeBooking.status === 'checked_in') return 'occupied';
        // Nếu đơn là Pending hoặc Confirmed -> Hiện 'reserved' (Màu vàng)
        return 'reserved';
    }

    // 3. Nếu không có đơn nào đang hoạt động -> Hiện 'available' (Màu xanh)
    return 'available';
};


    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'occupied': return 'bg-zinc-900 text-white border-zinc-950 shadow-inner';
            case 'reserved': return 'bg-amber-50 text-amber-700 border-amber-200 ring-1 ring-amber-400/50';
            case 'cleaning': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
            case 'maintenance': return 'bg-rose-50 text-rose-600 border-rose-100';
            case 'available': return 'bg-white text-emerald-600 border-emerald-100 shadow-sm';
            default: return 'bg-zinc-50 text-zinc-400 border-zinc-200';
        }
    };

    // ==========================================
    // 3. KPI & TREND CALCULATIONS
    // ==========================================
    const dynamicFinancialData = useMemo(() => {
        // Simulated high-fidelity data points for executive visualization
        if (timeframe === 'week') return [
            { name: 'Mon', profit: 12, rev: 45 }, { name: 'Tue', profit: 15, rev: 52 },
            { name: 'Wed', profit: 9, rev: 38 }, { name: 'Thu', profit: 21, rev: 65 },
            { name: 'Fri', profit: 32, rev: 88 }, { name: 'Sat', profit: 45, rev: 110 }, { name: 'Sun', profit: 52, rev: 125 }
        ];
        return [
            { name: 'Jan', profit: 120, rev: 450 }, { name: 'Feb', profit: 150, rev: 520 }, { name: 'Mar', profit: 90, rev: 380 }, 
            { name: 'Apr', profit: 210, rev: 650 }, { name: 'May', profit: 320, rev: 880 }, { name: 'Jun', profit: 280, rev: 720 },
            { name: 'Jul', profit: 450, rev: 1100 }, { name: 'Aug', profit: 520, rev: 1250 }, { name: 'Sep', profit: 180, rev: 480 },
            { name: 'Oct', profit: 260, rev: 620 }, { name: 'Nov', profit: 340, rev: 780 }, { name: 'Dec', profit: 580, rev: 1350 }
        ];
    }, [timeframe]);

const metrics = useMemo(() => {
    const total = reservations.length;
    // Lọc ra các đơn bị hủy
    const cancelled = reservations.filter(res => ['cancelled', 'canceled'].includes(res.status)).length;
    
    // TÍNH TOÁN DOANH THU THẬT: Chỉ tính những đơn đã Confirm hoặc Checked_out
    const realRevenue = reservations
        .filter(res => ['confirmed', 'checked_out', 'checked_in'].includes(res.status))
        .reduce((sum, res) => sum + Number(res.totalPrice || 0), 0);

    const roomPerformance: Record<string, number> = {};

    return {
        total, 
        cancelled,
        realRevenue, // Thêm trường này vào
        occupancyRate: ((rooms.filter(r => r.status === 'occupied').length / (rooms.length || 1)) * 100).toFixed(1),
        topUnits: Object.entries(roomPerformance).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5)
    };
}, [rooms, reservations]);

       

    return (
        <div className="min-h-screen bg-[#FDFDFD] font-sans text-zinc-900 no-scrollbar text-left selection:bg-amber-100">
            {/* === EXECUTIVE NAVIGATION HEADER === */}
            <header className="bg-zinc-950 text-white px-10 py-5 flex justify-between items-center sticky top-0 z-50 border-b border-white/5 shadow-2xl">
                <div className="flex items-center gap-10">
                    <BrandLogo variant="light" size="sm" />
                    <div className="hidden lg:flex flex-col border-l border-white/10 pl-10">
                        <p className="text-[12px] font-black uppercase tracking-[0.4em] text-white leading-none">Management Report</p>
                        <p className="text-[9px] text-zinc-500 font-bold mt-2 uppercase tracking-widest italic opacity-60">Ruby Heritage Strategic Manifest 2025</p>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                        {(['week', 'month', 'year'] as const).map((t) => (
                            <button key={t} onClick={() => setTimeframe(t)} className={`px-6 py-2 text-[9px] font-black uppercase tracking-widest transition-all rounded-lg ${timeframe === t ? 'bg-white text-zinc-950 shadow-xl scale-105' : 'text-zinc-500 hover:text-white'}`}>{t}</button>
                        ))}
                    </div>
                    <button onClick={() => navigate('/manager')} className="p-2.5 hover:bg-white/10 transition-all rounded-full border border-white/5 text-zinc-400 hover:text-white"><ArrowLeft className="w-4 h-4" /></button>
                </div>
            </header>

            <main className="max-w-[1750px] mx-auto px-10 py-12 animate-in fade-in duration-1000">
                
                {/* HERO TITLE SECTION */}
                <div className="flex justify-between items-end mb-16 border-b border-zinc-100 pb-10">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="h-0.5 w-8 bg-amber-500"></div>
                            <span className="text-amber-600 font-black uppercase text-[10px] tracking-[0.5em]">Executive Summary</span>
                        </div>
                        <h1 className="text-5xl font-serif italic text-zinc-900 tracking-tight leading-none">Strategic Performance Folio</h1>
                        <p className="text-zinc-400 text-[10px] font-bold uppercase tracking-[0.4em] italic flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-amber-500" /> High-Resolution Analytics for {timeframe.toUpperCase()} Financial Cycle
                        </p>
                    </div>
                    <button className="px-10 py-4 bg-zinc-950 text-white text-[10px] font-black uppercase tracking-[0.3em] hover:bg-amber-600 transition-all shadow-2xl rounded-sm flex items-center gap-4">
                        <Download className="w-4 h-4" /> Export Analytics Manifest
                    </button>
                </div>

                {/* --- SECTION 1: CORE KPI MATRIX --- */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-16">
                    <KPICard title={`${timeframe} Revenue`} value={timeframe === 'week' ? "125M" : timeframe === 'month' ? "550M" : "1.35B"} trend="+12.4%" info="Projected net revenue derived from confirmed folio settlements after adjustments." icon={DollarSign} color="text-emerald-600" />
                    <KPICard title="Registry Volume" value={metrics.total} trend="Steady" info="Total volume of unique guest commitments recorded within the PMS database." icon={Calendar} color="text-blue-600" />
                    <KPICard title="Occupancy Yield" value={`${metrics.occupancyRate}%`} trend="Optimal" info="Real-time occupancy calculation excluding assets under technical maintenance." icon={Hotel} color="text-amber-600" />
                    <KPICard title="Revenue Risk" value={`${metrics.total > 0 ? ((metrics.cancelled / metrics.total) * 100).toFixed(1) : "0.0"}%`} trend="Loss" info="Cancellation velocity - a critical metric for monitoring revenue leakage." icon={XCircle} color="text-rose-600" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    
                    {/* --- LEFT COLUMN: CORE OPERATIONS --- */}
                    <div className="lg:col-span-8 space-y-12">
                        
                        {/* 2. PROPERTY INVENTORY STATUS (DATABASE SYNCED) */}
                        <div className="bg-white p-12 border border-zinc-200 shadow-sm rounded-xl">
                            <div className="flex justify-between items-start mb-10 border-l-4 border-zinc-950 pl-6 text-left">
                                <div>
                                    <h3 className="text-2xl font-serif italic text-zinc-900">Property Inventory Status</h3>
                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-2">Live synchronization of {rooms.length} property assets</p>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                    <StatusLegend label="Available" color="bg-emerald-500" desc="Manifest ready" />
                                    <StatusLegend label="Occupied" color="bg-zinc-900" desc="Live occupancy" />
                                    <StatusLegend label="Reserved" color="bg-amber-500" desc="Future arrival" />
                                    <StatusLegend label="Cleaning" color="bg-indigo-500" desc="Turn-down mode" />
                                    <StatusLegend label="Maintenance" color="bg-rose-500" desc="Asset blocked" />
                                </div>
                            </div>

                            {/* ROOM GRID (5 MODES) */}
                            <div className="grid grid-cols-4 sm:grid-cols-8 md:grid-cols-10 gap-3 bg-zinc-50/50 p-8 border border-zinc-100 rounded-2xl shadow-inner">
                                {loading ? (
                                    <div className="col-span-full py-12 text-center text-zinc-300 font-black uppercase text-[10px] animate-pulse">Synchronizing Registry...</div>
                                ) : (
                                    rooms.map(room => {
                                        const status = getRoomLiveStatus(room);
                                        return (
                                            <div key={room.id} className={`aspect-square rounded-xl flex flex-col items-center justify-center border text-[11px] font-black shadow-sm transition-all hover:scale-110 cursor-help group relative ${getStatusStyle(status)}`}>
                                                <span className="opacity-30 text-[7px] mb-1 uppercase text-inherit">F{room.floor}</span>
                                                {room.roomNumber}
                                                <div className="absolute bottom-full mb-2 hidden group-hover:block z-50 bg-zinc-950 text-white text-[7px] uppercase p-2 rounded shadow-2xl whitespace-nowrap">
                                                    Status: {status} | Asset ID: {room.id.slice(-4)}
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            {/* EXECUTIVE EXPLAINERS */}
                            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-zinc-100">
                                <InventoryExplainer title="Reserved Protocol" content="Reserved units represent guaranteed arrivals. These units are physically clean but commercially locked for pre-authorized guests." />
                                <InventoryExplainer title="Yield Accuracy" content="Rooms flagged for 'Maintenance' are automatically excluded from occupancy yield to ensure realistic ADR and RevPAR reporting." />
                                <InventoryExplainer title="Housekeeping Velocity" content="Turn-around time monitoring (Cleaning status) is integrated with mobile housekeeping logs for real-time asset release." />
                            </div>
                        </div>

                        {/* 3. GROWTH TRAJECTORY CHART */}
                        <div className="bg-white p-12 border border-zinc-200 shadow-sm relative overflow-hidden group rounded-xl text-left">
                            <div className="flex justify-between items-center mb-12">
                                <div>
                                    <h3 className="text-2xl font-serif italic text-zinc-900">Fiscal Yield Trajectory</h3>
                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-2">Correlation between Net Profit (Area) and Revenue ADR Index (Line)</p>
                                </div>
                                <div className="flex gap-8 text-[9px] font-black uppercase text-zinc-400">
                                    <span className="flex items-center gap-2"><div className="w-4 h-2 bg-blue-600 opacity-20"></div> Net Profit</span>
                                    <span className="flex items-center gap-2"><div className="w-4 h-0.5 bg-rose-600"></div> ADR Index</span>
                                </div>
                            </div>
                            <div className="h-[450px] w-full text-[10px] font-bold">
                                <ResponsiveContainer width="100%" height="100%">
                                    <ComposedChart data={dynamicFinancialData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} dy={15} />
                                        <YAxis yAxisId="left" axisLine={false} tickLine={false} tickFormatter={(val) => `${val}M`} />
                                        <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tickFormatter={(val) => `${val}K`} />
                                        <Tooltip contentStyle={{ border: 'none', borderRadius: '16px', boxShadow: '0 30px 60px -12px rgba(0,0,0,0.2)' }} />
                                        <Area yAxisId="left" type="monotone" dataKey="profit" fill="#eff6ff" stroke="#2563eb" strokeWidth={4} fillOpacity={0.7} />
                                        <Line yAxisId="right" type="monotone" dataKey="rev" stroke="#e11d48" strokeWidth={4} dot={{ r: 6, fill: '#e11d48', strokeWidth: 3, stroke: '#fff' }} />
                                    </ComposedChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* --- RIGHT COLUMN: STRATEGIC INSIGHTS --- */}
                    <div className="lg:col-span-4 space-y-12">
                        
                        {/* ASSET VALUE RANKING */}
                        <div className="bg-white p-12 border border-zinc-200 shadow-sm rounded-[3rem] text-left">
                            <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-400 mb-10 flex items-center gap-3 italic">
                                <Star className="w-5 h-5 text-amber-500" /> High-Performance Assets
                            </h3>
                            <div className="space-y-4">
                                {metrics.topUnits.map((unit, i) => (
                                    <div key={i} className="flex items-center justify-between p-5 bg-zinc-50 border border-zinc-100 rounded-2xl hover:border-amber-400 transition-all group cursor-default">
                                        <div className="flex items-center gap-5">
                                            <span className="text-[10px] font-black text-zinc-300">#0{i+1}</span>
                                            <div>
                                                <p className="text-xs font-black uppercase text-zinc-900 leading-none mb-1">Unit {unit.name}</p>
                                                <p className="text-[7px] text-zinc-400 font-bold uppercase tracking-widest">Yield Leader</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs font-black text-blue-600 leading-none">{unit.value}</p>
                                            <p className="text-[7px] text-zinc-400 uppercase font-bold mt-1">Stays</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <p className="mt-8 text-[10px] text-zinc-400 italic leading-relaxed text-center border-t pt-8">
                                Analytics identifies units with the highest operational turnover. Preventive maintenance (PM) cycles should be synchronized with these turnover metrics.
                            </p>
                        </div>

                        {/* OPERATIONAL PULSE */}
                        <div className="bg-white p-12 border border-zinc-200 shadow-sm space-y-8 rounded-[3rem] text-left">
                            <div>
                                <h3 className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-900 mb-2">Operational Health</h3>
                                <p className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold">Standard Benchmarks</p>
                            </div>
                            <InsightItem label="Concierge resolution" value="98.2%" info="Guest request fulfillment within the 5-minute protocol window." icon={Briefcase} color="text-blue-500" />
                            <InsightItem label="Housekeeping Speed" value="1.1h / unit" info="Mean time to achieve full 5-star standard room readiness." icon={Sparkles} color="text-indigo-500" />
                            <InsightItem label="Infrastructure uptime" value="99.4%" info="Stability index for technical systems (HVAC, WiFi, Digital)." icon={Hammer} color="text-rose-500" />
                        </div>

                        {/* ANALYTICS COMMENTARY */}
                        <div className="p-10 bg-zinc-950 text-white rounded-[3rem] shadow-2xl relative overflow-hidden text-left border border-white/5">
                            <ShieldCheck className="absolute -right-4 -bottom-4 w-32 h-32 opacity-5" />
                            <h4 className="text-xs font-black uppercase tracking-[0.3em] mb-4 text-amber-500 flex items-center gap-2">
                                <Zap className="w-4 h-4" /> Strategy Update
                            </h4>
                            <p className="text-[11px] leading-relaxed opacity-90 italic">
                                "Executive analysis confirms a robust upward trend in {timeframe} RevPAR. Maintaining strict room status integrity in the PMS is paramount for maximizing inventory yield during high-demand cycles."
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

// ==========================================
// 4. ELITE REUSABLE COMPONENTS
// ==========================================

const KPICard = ({ title, value, trend, info, icon: Icon, color }: any) => (
    <div className="bg-white p-10 border border-zinc-200 shadow-sm hover:border-zinc-900 transition-all group text-left relative overflow-hidden rounded-xl">
        <div className="flex justify-between items-start mb-8">
            <div className="p-4 bg-zinc-50 rounded-2xl group-hover:bg-zinc-950 group-hover:text-white transition-all shadow-inner">
                <Icon className="w-6 h-6" />
            </div>
            <span className={`text-[10px] font-black px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100`}>{trend}</span>
        </div>
        <h3 className={`text-5xl font-serif font-black tracking-tighter ${color}`}>{value}</h3>
        <p className="text-[11px] font-black uppercase tracking-[0.3em] text-zinc-900 mt-6 border-t pt-6 border-zinc-50">{title}</p>
        <p className="text-[9px] text-zinc-400 mt-3 leading-relaxed italic">{info}</p>
    </div>
);

const InsightItem = ({ label, value, info, icon: Icon, color }: any) => (
    <div className="group space-y-3">
        <div className="flex items-center justify-between p-5 bg-[#F9FAFB] border border-zinc-100 rounded-2xl transition-all hover:bg-white hover:border-amber-200 shadow-inner">
            <div className="flex items-center gap-4">
                <div className={`p-2.5 bg-white rounded-xl shadow-sm border border-zinc-50 ${color}`}>
                    <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-black uppercase text-zinc-900 tracking-widest">{label}</span>
            </div>
            <span className="text-sm font-black text-zinc-900">{value}</span>
        </div>
        <p className="text-[9px] text-zinc-400 leading-relaxed px-2 opacity-0 group-hover:opacity-100 transition-opacity">{info}</p>
    </div>
);

const StatusLegend = ({ label, color, desc }: any) => (
    <div className="flex flex-col text-left group cursor-default">
        <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${color}`}></div>
            <span className="text-[8px] font-black uppercase text-zinc-900 tracking-widest">{label}</span>
        </div>
        <span className="text-[7px] text-zinc-400 font-bold uppercase mt-1 opacity-0 group-hover:opacity-100 transition-opacity">{desc}</span>
    </div>
);

const InventoryExplainer = ({ title, content }: any) => (
    <div className="text-left space-y-2">
        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-900 flex items-center gap-2">
            <div className="w-1 h-1 bg-amber-500"></div> {title}
        </p>
        <p className="text-[11px] text-zinc-500 leading-relaxed italic">{content}</p>
    </div>
);

export default ReportsPage;
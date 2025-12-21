import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
    Save, ArrowLeft, Loader2, History, Clock, 
    User, ArrowRight, Banknote, ShieldCheck, 
    TrendingUp, AlertCircle, X 
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { api } from '../api';

const PricingPage: React.FC = () => {
    const [roomTypes, setRoomTypes] = useState<any[]>([]);
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showHistory, setShowHistory] = useState(false);
    const [isSaving, setIsSaving] = useState<string | null>(null);

    // --- 1. DATA INITIALIZATION ---
    const loadData = async () => {
        setLoading(true);
        try {
            // Fetching from synchronized API layer
            const [typesData, historyData] = await Promise.all([
                api.getRoomTypes(),
                api.getPriceHistory()
            ]);
            setRoomTypes(typesData.roomTypes || typesData || []);
            setHistory(historyData.history || historyData || []);
        } catch (error) {
            console.error("Master Data Sync Error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadData(); }, []);

    // --- 2. CURRENCY FORMATTING LOGIC ---
    // Hiển thị số có dấu chấm: 2400000 -> 2.400.000
    const formatVisual = (val: number) => {
        return new Intl.NumberFormat('vi-VN').format(val || 0);
    };

    // Chuyển đổi ngược lại để lưu vào Database
    const parseRaw = (str: string) => {
        return Number(str.replace(/\D/g, ''));
    };

    const handleInputChange = (id: string, value: string) => {
        const numericValue = parseRaw(value);
        setRoomTypes(prev => prev.map(rt => 
            rt.id === id ? { ...rt, basePrice: numericValue } : rt
        ));
    };

    // --- 3. DATABASE SYNCHRONIZATION ---
    const handleSave = async (id: string, price: number) => {
        setIsSaving(id);
        try {
            // Sync with backend pricing route
            await api.updateRoomPrice(id, price);
            
            // Re-fetch to update history timeline
            const updatedHistory = await api.getPriceHistory();
            setHistory(updatedHistory.history || updatedHistory || []);
            
            alert("Pricing synchronization successful.");
        } catch (e) {
            alert("Database write error. Check connectivity.");
        } finally {
            setIsSaving(null);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC]">
            <Loader2 className="w-10 h-10 animate-spin text-zinc-900 mb-4" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">Loading Secure Pricing Module...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#FDFDFD] font-sans text-zinc-900 no-scrollbar text-left">
            {/* === EXECUTIVE NAVIGATION === */}
            <header className="bg-white/80 backdrop-blur-md border-b border-zinc-100 px-10 py-5 flex justify-between items-center sticky top-0 z-50">
                <div className="flex items-center gap-6">
                    <Link to="/manager"><BrandLogo variant="dark" size="sm" /></Link>
                    <div className="h-6 w-px bg-zinc-200"></div>
                    <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-900 leading-none">Rate Management</span>
                        <span className="text-[8px] font-bold text-emerald-600 uppercase mt-1 flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" /> Encrypted Session
                        </span>
                    </div>
                </div>
                <div className="flex items-center gap-8">
                    <button 
                        onClick={() => setShowHistory(true)}
                        className="group flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-zinc-900 transition-all"
                    >
                        <History className="w-4 h-4 group-hover:rotate-[-45deg] transition-transform" /> Audit Logs
                    </button>
                    <Link to="/manager" className="text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-zinc-900 flex items-center">
                        <ArrowLeft className="w-4 h-4 mr-2" /> Return
                    </Link>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-10 py-16">
                {/* === HERO SECTION === */}
                <div className="flex justify-between items-end mb-16">
                    <div className="border-l-4 border-zinc-900 pl-8">
                        <h1 className="text-5xl font-serif italic text-zinc-900 leading-tight">Yield & Revenue</h1>
                        <p className="text-zinc-400 text-[10px] mt-4 uppercase tracking-[0.4em] font-black italic">Adjust base rates for 2025 hospitality cycle</p>
                    </div>
                    <div className="hidden lg:flex gap-10">
                        <StatBrief label="Active Categories" value={roomTypes.length} />
                        <StatBrief label="Last Modified" value={history[0] ? new Date(history[0].createdAt).toLocaleDateString() : 'N/A'} />
                    </div>
                </div>

                {/* === PRICING GRID === */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {roomTypes.map((rt) => (
                        <div key={rt.id} className="bg-white p-12 border border-zinc-100 shadow-sm hover:shadow-2xl transition-all duration-500 group relative overflow-hidden">
                            {/* Chìm decor */}
                            <Banknote className="absolute -right-6 -bottom-6 w-32 h-32 text-zinc-900 opacity-[0.02] group-hover:scale-110 transition-transform" />
                            
                            <h3 className="font-serif italic text-3xl text-zinc-900 mb-10">{rt.name}</h3>
                            
                            <div className="space-y-8 relative z-10">
                                <div>
                                    <label className="flex justify-between items-center text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-4 italic">
                                        Base Rate (VND / Night)
                                        <TrendingUp className="w-3 h-3 text-emerald-500" />
                                    </label>
                                    <div className="flex items-center border-b-2 border-zinc-100 focus-within:border-zinc-900 transition-all pb-4">
                                        <span className="text-zinc-300 font-serif text-2xl mr-4">₫</span>
                                        <input 
                                            type="text" 
                                            className="w-full outline-none font-serif text-4xl text-zinc-900 bg-transparent" 
                                            value={formatVisual(rt.basePrice)} 
                                            onChange={(e) => handleInputChange(rt.id, e.target.value)} 
                                        />
                                    </div>
                                    <div className="flex justify-between mt-5">
                                        <span className="text-[8px] font-bold text-zinc-300 uppercase tracking-tighter">Database Value</span>
                                        <span className="text-[10px] font-black text-zinc-400">
                                            {formatVisual(rt.basePrice)} <span className="text-[8px] opacity-60">VND</span>
                                        </span>
                                    </div>
                                </div>

                                <button 
                                    onClick={() => handleSave(rt.id, rt.basePrice)} 
                                    disabled={isSaving === rt.id}
                                    className={`w-full py-5 text-[10px] font-black uppercase tracking-[0.3em] flex justify-center items-center transition-all shadow-xl
                                        ${isSaving === rt.id ? 'bg-zinc-100 text-zinc-400' : 'bg-zinc-900 text-white hover:bg-emerald-700'}`}
                                >
                                    {isSaving === rt.id ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4 mr-3" /> Sync Rates
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </main>

            {/* === AUDIT LOG PANEL (SLIDE-OVER) === */}
            {showHistory && (
                <div className="fixed inset-0 z-[100] flex justify-end">
                    <div className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm" onClick={() => setShowHistory(false)} />
                    
                    <div className="h-full w-full max-w-xl bg-white shadow-2xl relative z-10 animate-in slide-in-from-right duration-500 flex flex-col">
                        <div className="p-12 border-b border-zinc-100 flex justify-between items-center">
                            <div>
                                <h2 className="text-3xl font-serif italic text-zinc-900">Price Audit Trail</h2>
                                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400 mt-2 italic">Official rate modification records</p>
                            </div>
                            <button onClick={() => setShowHistory(false)} className="p-3 hover:bg-zinc-50 rounded-full transition-colors">
                                <X className="w-6 h-6 text-zinc-400" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-12 no-scrollbar space-y-12">
                            {history.length > 0 ? history.map((log, index) => (
                                <div key={index} className="border-l-2 border-zinc-100 pl-8 pb-4 relative group">
                                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-2 border-zinc-900 group-hover:bg-zinc-900 transition-colors shadow-sm" />
                                    
                                    <div className="flex items-center gap-4 text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-4">
                                        <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" /> {new Date(log.createdAt).toLocaleString()}</span>
                                        <span className="flex items-center gap-1.5"><User className="w-3 h-3" /> {log.updatedBy || 'Manager'}</span>
                                    </div>
                                    
                                    <h4 className="font-serif text-xl text-zinc-900 mb-4">{log.roomTypeName}</h4>
                                    
                                    <div className="bg-zinc-50 p-6 flex items-center justify-between border border-zinc-100 rounded-sm">
                                        <div className="text-left">
                                            <p className="text-[7px] font-black text-zinc-400 uppercase mb-1">Previous</p>
                                            <span className="text-xs text-zinc-400 line-through">{formatVisual(log.oldPrice)}</span>
                                        </div>
                                        <ArrowRight className="w-4 h-4 text-emerald-500" />
                                        <div className="text-right">
                                            <p className="text-[7px] font-black text-zinc-400 uppercase mb-1">New Rate</p>
                                            <span className="text-sm font-black text-emerald-600 underline decoration-emerald-200 decoration-2 underline-offset-4">
                                                {formatVisual(log.newPrice)} VND
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-20">
                                    <AlertCircle className="w-12 h-12 text-zinc-100 mx-auto mb-4" />
                                    <p className="text-[10px] font-black uppercase text-zinc-300 tracking-[0.2em]">No modification logs found</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- HELPER COMPONENTS ---
const StatBrief = ({ label, value }: any) => (
    <div className="text-left">
        <p className="text-[8px] font-black uppercase tracking-widest text-zinc-400 mb-1">{label}</p>
        <p className="text-xl font-serif italic text-zinc-900">{value}</p>
    </div>
);

export default PricingPage;
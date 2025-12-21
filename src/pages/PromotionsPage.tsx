import React, { useState, useEffect } from 'react';
import { Tag, Plus, Trash2, X, ArrowLeft, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { api } from '../api';

const PromotionsPage: React.FC = () => {
    const [promotions, setPromotions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Đồng bộ tên biến discountPercent với logic trong ManagerController
    const [newPromo, setNewPromo] = useState({ 
        code: '', 
        description: '', 
        discountPercent: 10, 
        startDate: '', 
        endDate: '' 
    });

    useEffect(() => { loadPromos(); }, []);

    const loadPromos = async () => {
        setLoading(true);
        try {
            const data = await api.getPromotions();
            setPromotions(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // Gửi discountPercent, Backend sẽ map vào discountValue
            await api.createPromotion(newPromo);
            setIsModalOpen(false);
            loadPromos();
            alert("Strategic Promotion Dispatched!");
        } catch (e) {
            alert("Failed to create promotion.");
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm("Archiving this campaign will remove it from the system. Proceed?")) {
            await api.deletePromotion(id);
            loadPromos();
        }
    };

    return (
        <div className="min-h-screen bg-[#FDFDFD] font-sans text-zinc-900 no-scrollbar text-left">
            <header className="bg-white border-b border-stone-200 px-10 py-5 flex justify-between items-center sticky top-0 z-50">
                <div className="flex items-center gap-6">
                    <Link to="/manager"><BrandLogo variant="dark" size="sm" /></Link>
                    <div className="h-6 w-px bg-stone-200"></div>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400 italic">Campaign Intelligence</span>
                </div>
                <Link to="/manager" className="text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-zinc-900 flex items-center transition-all">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
                </Link>
            </header>

            <main className="max-w-7xl mx-auto px-10 py-16">
                <div className="flex justify-between items-end mb-16 border-l-4 border-zinc-900 pl-8">
                    <div>
                        <h1 className="text-4xl font-serif italic text-zinc-900">Marketing & Yield</h1>
                        <p className="text-zinc-400 text-[10px] mt-4 uppercase tracking-[0.4em] font-black italic italic">Manage active promotional codes and seasonal offers</p>
                    </div>
                    <button onClick={() => setIsModalOpen(true)} className="flex items-center px-8 py-4 bg-zinc-900 text-white text-[10px] font-black uppercase tracking-[0.2em] hover:bg-amber-600 transition-all shadow-xl">
                        <Plus className="w-4 h-4 mr-3" /> Create Campaign
                    </button>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-zinc-300" /></div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {promotions.map((promo) => (
                            <div key={promo.id} className="bg-white p-10 border border-stone-100 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
                                <div className="flex items-center space-x-6 mb-8 border-b border-stone-50 pb-6 text-left">
                                    <div className="p-4 bg-stone-50 group-hover:bg-zinc-950 transition-colors duration-500">
                                        <Tag className="w-5 h-5 text-amber-600 group-hover:text-white" />
                                    </div>
                                    <div>
                                        <h3 className="font-serif italic text-2xl text-zinc-900">{promo.code}</h3>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mt-1">{promo.description}</p>
                                    </div>
                                </div>
                                
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-[9px] font-black uppercase text-zinc-400 tracking-widest">Yield Discount</span>
                                        {/* FIX: Sử dụng discountValue từ Entity */}
                                        <span className="font-serif text-2xl text-amber-600">{promo.discountValue}%</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-[9px] font-black uppercase text-zinc-400 tracking-widest">Validity Period</span>
                                        <span className="text-[10px] font-bold text-zinc-600">{promo.startDate} — {promo.endDate}</span>
                                    </div>
                                </div>
                                
                                <button onClick={() => handleDelete(promo.id)} className="mt-10 w-full py-3 border border-stone-100 text-rose-400 text-[9px] font-black uppercase tracking-[0.2em] hover:bg-rose-50 hover:border-rose-100 transition-all">
                                    Archive Campaign
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* === CREATE MODAL === */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/40 backdrop-blur-sm">
                    <div className="bg-white p-12 w-full max-w-lg shadow-2xl border-t-8 border-zinc-950 animate-in fade-in zoom-in duration-300">
                        <h2 className="text-3xl font-serif italic mb-8">Initiate New Campaign</h2>
                        <form onSubmit={handleAdd} className="space-y-8 text-left">
                            <div className="space-y-2">
                                <label className="text-[9px] font-black uppercase text-zinc-400 tracking-[0.2em]">Promo Code</label>
                                <input required placeholder="E.G. SUMMER2025" className="w-full pb-3 border-b-2 border-stone-100 outline-none font-serif text-xl uppercase focus:border-zinc-950 transition-colors" value={newPromo.code} onChange={e => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[9px] font-black uppercase text-zinc-400 tracking-[0.2em]">Campaign Description</label>
                                <input required placeholder="Seasonal Yield Offer" className="w-full pb-3 border-b-2 border-stone-100 outline-none font-serif text-lg focus:border-zinc-950" value={newPromo.description} onChange={e => setNewPromo({ ...newPromo, description: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[9px] font-black uppercase text-zinc-400 tracking-[0.2em]">Discount Percentage (%)</label>
                                <input required type="number" className="w-full pb-3 border-b-2 border-stone-100 outline-none font-serif text-2xl focus:border-zinc-950" value={newPromo.discountPercent} onChange={e => setNewPromo({ ...newPromo, discountPercent: Number(e.target.value) })} />
                            </div>
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black uppercase text-zinc-400 tracking-[0.2em]">Start Date</label>
                                    <input required type="date" className="w-full pb-3 border-b-2 border-stone-100 outline-none font-bold text-xs" value={newPromo.startDate} onChange={e => setNewPromo({ ...newPromo, startDate: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black uppercase text-zinc-400 tracking-[0.2em]">End Date</label>
                                    <input required type="date" className="w-full pb-3 border-b-2 border-stone-100 outline-none font-bold text-xs" value={newPromo.endDate} onChange={e => setNewPromo({ ...newPromo, endDate: e.target.value })} />
                                </div>
                            </div>
                            <div className="flex gap-6 pt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 border border-stone-200 text-[10px] font-black uppercase tracking-widest hover:bg-stone-50 transition-all">Cancel</button>
                                <button type="submit" className="flex-1 py-4 bg-zinc-950 text-white text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg">Confirm Campaign</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PromotionsPage;
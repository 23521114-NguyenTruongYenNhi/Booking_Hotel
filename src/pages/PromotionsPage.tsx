// src/pages/PromotionsPage.tsx
import React, { useState } from 'react';
import { Tag, Plus, Trash2, Calendar, X, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';

interface Promotion {
    id: string; code: string; description: string; discountPercent: number; startDate: string; endDate: string; isActive: boolean;
}

const PromotionsPage: React.FC = () => {
    // English Mock Data
    const [promotions, setPromotions] = useState<Promotion[]>([
        { id: '1', code: 'SUMMER25', description: 'Exclusive Summer Getaway Offer', discountPercent: 20, startDate: '2025-06-01', endDate: '2025-08-31', isActive: true },
        { id: '2', code: 'LOYALTY', description: 'Returning Guest Privilege', discountPercent: 15, startDate: '2025-01-01', endDate: '2025-12-31', isActive: true },
        { id: '3', code: 'EARLYBIRD', description: 'Book 30 Days in Advance', discountPercent: 10, startDate: '2025-01-01', endDate: '2025-12-31', isActive: false },
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newPromo, setNewPromo] = useState({ code: '', description: '', discountPercent: 10, startDate: '', endDate: '' });

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        const promo: Promotion = {
            id: Date.now().toString(),
            code: newPromo.code.toUpperCase(),
            description: newPromo.description,
            discountPercent: Number(newPromo.discountPercent),
            startDate: newPromo.startDate,
            endDate: newPromo.endDate,
            isActive: true
        };
        setPromotions([...promotions, promo]);
        setIsModalOpen(false);
        setNewPromo({ code: '', description: '', discountPercent: 10, startDate: '', endDate: '' });
    };

    const handleDelete = (id: string) => {
        if (confirm('Delete this promotion?')) setPromotions(promotions.filter(p => p.id !== id));
    };

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900">
            <div className="bg-white border-b border-stone-200 px-8 py-4 flex justify-between items-center sticky top-0 z-40">
                <div className="flex items-center gap-4">
                    <Link to="/manager"><BrandLogo variant="dark" size="sm" /></Link>
                    <div className="h-6 w-px bg-stone-200"></div>
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Promotions</span>
                </div>
                <Link to="/manager" className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-900 flex items-center">
                    <ArrowLeft className="w-3 h-3 mr-2" /> Dashboard
                </Link>
            </div>

            <main className="max-w-7xl mx-auto px-6 py-12">
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <h1 className="text-3xl font-serif text-zinc-900 mb-2">Campaigns</h1>
                        <p className="text-zinc-500 font-light text-sm">Manage discount codes and marketing offers.</p>
                    </div>
                    <button onClick={() => setIsModalOpen(true)} className="flex items-center px-8 py-3 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-amber-700 transition shadow-lg">
                        <Plus className="w-4 h-4 mr-2" /> Create New
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {promotions.map((promo) => (
                        <div key={promo.id} className="bg-white p-6 border border-stone-100 shadow-sm relative group overflow-hidden">
                            <div className="absolute top-0 right-0 w-20 h-20 bg-stone-50 rounded-bl-full -mr-10 -mt-10 transition group-hover:bg-amber-50"></div>
                            <div className={`absolute top-4 right-4 text-[9px] font-bold uppercase tracking-widest ${promo.isActive ? 'text-green-600' : 'text-red-500'}`}>
                                {promo.isActive ? 'Active' : 'Expired'}
                            </div>

                            <div className="flex items-center space-x-4 mb-6 mt-2 relative z-10">
                                <div className="p-3 bg-stone-50 rounded border border-stone-100 text-zinc-400 group-hover:text-amber-600 transition">
                                    <Tag className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-serif text-2xl text-zinc-900 tracking-wide">{promo.code}</h3>
                                    <p className="text-xs text-zinc-400 font-light">{promo.description}</p>
                                </div>
                            </div>

                            <div className="space-y-3 border-t border-stone-100 pt-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Discount</span>
                                    <span className="font-serif text-lg text-amber-600">{promo.discountPercent}%</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Duration</span>
                                    <span className="text-xs font-medium text-zinc-600">{promo.startDate} — {promo.endDate}</span>
                                </div>
                            </div>

                            <button onClick={() => handleDelete(promo.id)} className="mt-6 w-full py-2 border border-red-100 text-red-400 text-[10px] font-bold uppercase tracking-widest hover:bg-red-50 hover:text-red-600 transition">
                                Remove
                            </button>
                        </div>
                    ))}
                </div>

                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 backdrop-blur-sm">
                        <div className="bg-white p-8 w-full max-w-md shadow-2xl relative border-t-4 border-amber-600">
                            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-900"><X className="w-5 h-5" /></button>
                            <h2 className="text-2xl font-serif mb-6 text-zinc-900">New Promotion</h2>
                            <form onSubmit={handleAdd} className="space-y-5">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Code</label>
                                    <input required type="text" className="w-full pb-2 border-b border-stone-200 outline-none font-serif text-lg uppercase" placeholder="CODE2025" value={newPromo.code} onChange={e => setNewPromo({ ...newPromo, code: e.target.value })} />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Description</label>
                                    <input required type="text" className="w-full pb-2 border-b border-stone-200 outline-none font-serif text-base" placeholder="Campaign name" value={newPromo.description} onChange={e => setNewPromo({ ...newPromo, description: e.target.value })} />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Discount (%)</label>
                                    <input required type="number" className="w-full pb-2 border-b border-stone-200 outline-none font-serif text-lg" value={newPromo.discountPercent} onChange={e => setNewPromo({ ...newPromo, discountPercent: Number(e.target.value) })} />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Start</label>
                                        <input required type="date" className="w-full pb-2 border-b border-stone-200 outline-none font-serif" value={newPromo.startDate} onChange={e => setNewPromo({ ...newPromo, startDate: e.target.value })} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">End</label>
                                        <input required type="date" className="w-full pb-2 border-b border-stone-200 outline-none font-serif" value={newPromo.endDate} onChange={e => setNewPromo({ ...newPromo, endDate: e.target.value })} />
                                    </div>
                                </div>
                                <button type="submit" className="w-full py-3 bg-zinc-900 text-white font-bold uppercase tracking-widest text-xs hover:bg-amber-600 transition mt-4">Create Promotion</button>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default PromotionsPage;
// src/pages/PricingPage.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { mockRoomTypes } from '../mocks/roomTypes';
import { Save, DollarSign, Tag, ArrowLeft } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

const PricingPage: React.FC = () => {
    const [roomTypes, setRoomTypes] = useState(mockRoomTypes);

    const handlePriceChange = (id: string, newPrice: number) => {
        setRoomTypes(prev => prev.map(rt =>
            rt.id === id ? { ...rt, basePrice: newPrice } : rt
        ));
    };

    const handleSave = () => {
        alert("Giá phòng đã được cập nhật thành công.");
    };

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900">
            {/* Top Bar */}
            <div className="bg-white border-b border-stone-200 px-8 py-4 flex justify-between items-center sticky top-0 z-40">
                <div className="flex items-center gap-4">
                    <Link to="/manager"><BrandLogo variant="dark" size="sm" /></Link>
                    <div className="h-6 w-px bg-stone-200"></div>
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Pricing Strategy</span>
                </div>
                <Link to="/manager" className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-900 flex items-center">
                    <ArrowLeft className="w-3 h-3 mr-2" /> Dashboard
                </Link>
            </div>

            <main className="max-w-7xl mx-auto px-6 py-12">
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <h1 className="text-3xl font-serif text-zinc-900 mb-2">Room Rates</h1>
                        <p className="text-zinc-500 font-light text-sm">Điều chỉnh giá cơ bản cho từng hạng phòng.</p>
                    </div>
                    <button onClick={handleSave} className="flex items-center px-8 py-3 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-amber-700 transition shadow-lg">
                        <Save className="w-4 h-4 mr-2" /> Save Changes
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {roomTypes.map((rt) => (
                        <div key={rt.id} className="bg-white p-8 border border-stone-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-md transition group">
                            <div className="flex justify-between items-start mb-6">
                                <h3 className="font-serif text-xl text-zinc-900 group-hover:text-amber-700 transition">{rt.name}</h3>
                                <div className="p-2 bg-stone-50 rounded-full text-zinc-400">
                                    <Tag className="w-4 h-4" />
                                </div>
                            </div>

                            <p className="text-xs text-zinc-500 font-light line-clamp-2 mb-8 h-8">{rt.description}</p>

                            <div className="space-y-4">
                                <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Base Price (VND)</label>
                                <div className="relative flex items-center border-b border-stone-200 focus-within:border-amber-600 transition pb-2">
                                    <DollarSign className="w-4 h-4 text-zinc-400 mr-2" />
                                    <input
                                        type="number"
                                        className="w-full outline-none font-serif text-2xl text-zinc-900 bg-transparent placeholder-zinc-200"
                                        value={rt.basePrice}
                                        onChange={(e) => handlePriceChange(rt.id, Number(e.target.value))}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
};

export default PricingPage;
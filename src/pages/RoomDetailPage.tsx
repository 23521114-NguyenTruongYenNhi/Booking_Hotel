// src/pages/RoomDetailPage.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useBookingStore } from '../store/bookingStore';
import { RoomType } from '../types';
import { Check, Users, Maximize, Wifi, Tv, Coffee, ArrowLeft, Star } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';

const RoomDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { setSelectedRoom, setSearchParams } = useBookingStore();

    const [roomType, setRoomType] = useState<RoomType | null>(null);
    const [activeImage, setActiveImage] = useState(0);
    const [checkIn, setCheckIn] = useState('');
    const [checkOut, setCheckOut] = useState('');

    useEffect(() => {
        const loadRoom = async () => {
            const data = await api.getRoomTypes();
            const found = data.roomTypes.find(rt => rt.id === id);
            if (found) setRoomType(found);
        };
        loadRoom();
    }, [id]);

    const handleBookNow = () => {
        if (!roomType) return;
        setSelectedRoom({
            id: 'temp_id', roomNumber: 'TBD', roomTypeId: roomType.id,
            roomType: roomType, floor: 0, status: 'available'
        });
        setSearchParams({ checkIn, checkOut });
        navigate('/booking');
    };

    if (!roomType) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900 flex flex-col">
            <Header />

            <main className="flex-grow pt-[80px]">
                {/* --- HERO IMAGE (Full Width) --- */}
                <div className="relative h-[60vh] md:h-[70vh] w-full">
                    <img
                        src={roomType.images[activeImage] || 'https://via.placeholder.com/1920x600'}
                        alt={roomType.name}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20" />

                    {/* Thumbnail Selector */}
                    <div className="absolute bottom-8 left-8 flex space-x-4 overflow-x-auto pb-2">
                        {roomType.images.map((img, idx) => (
                            <button
                                key={idx}
                                onClick={() => setActiveImage(idx)}
                                className={`w-20 h-14 md:w-32 md:h-20 object-cover border-2 transition-all duration-300 ${idx === activeImage ? 'border-white opacity-100' : 'border-white/30 opacity-60 hover:opacity-100'}`}
                            >
                                <img src={img} className="w-full h-full object-cover" alt="" />
                            </button>
                        ))}
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-6 md:px-12 py-16">
                    {/* Back Button */}
                    <button onClick={() => navigate('/')} className="flex items-center text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 hover:text-amber-600 mb-8 transition">
                        <ArrowLeft className="w-3 h-3 mr-2" /> Back to Collection
                    </button>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                        {/* --- LEFT CONTENT --- */}
                        <div className="lg:col-span-2">
                            <div className="flex items-center space-x-2 text-amber-500 mb-4">
                                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                            </div>

                            <h1 className="text-4xl md:text-6xl font-serif font-medium text-zinc-900 mb-6 leading-tight">
                                {roomType.name}
                            </h1>

                            <div className="flex space-x-8 border-b border-stone-200 pb-8 mb-8">
                                <div className="flex items-center text-zinc-500 text-xs uppercase tracking-widest">
                                    <Users className="w-4 h-4 mr-2" /> {roomType.capacity} Guests
                                </div>
                                <div className="flex items-center text-zinc-500 text-xs uppercase tracking-widest">
                                    <Maximize className="w-4 h-4 mr-2" /> {roomType.sizeSqm} m²
                                </div>
                            </div>

                            <div className="prose prose-lg text-zinc-600 font-light leading-relaxed mb-12">
                                <p>{roomType.description}</p>
                            </div>

                            <h3 className="text-xl font-serif mb-6">Amenities</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-8">
                                {roomType.amenities.map((item, index) => (
                                    <div key={index} className="flex items-center text-sm text-zinc-600 font-light">
                                        <Check className="w-4 h-4 mr-3 text-amber-600 opacity-70" />
                                        {item}
                                    </div>
                                ))}
                                <div className="flex items-center text-sm text-zinc-600 font-light"><Wifi className="w-4 h-4 mr-3 text-amber-600 opacity-70" /> High-speed Wifi</div>
                                <div className="flex items-center text-sm text-zinc-600 font-light"><Tv className="w-4 h-4 mr-3 text-amber-600 opacity-70" /> 55" Smart TV</div>
                                <div className="flex items-center text-sm text-zinc-600 font-light"><Coffee className="w-4 h-4 mr-3 text-amber-600 opacity-70" /> Nespresso Machine</div>
                            </div>
                        </div>

                        {/* --- RIGHT SIDEBAR (Booking Form) --- */}
                        <div className="lg:col-span-1">
                            <div className="bg-white p-8 shadow-[0_20px_50px_rgba(0,0,0,0.05)] border-t-4 border-amber-600 sticky top-28">
                                <div className="flex justify-between items-baseline mb-8">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Starting from</span>
                                    <span className="text-3xl font-serif text-zinc-900">
                                        {roomType.basePrice.toLocaleString()} <span className="text-xs font-sans text-zinc-400 font-normal">VND / Night</span>
                                    </span>
                                </div>

                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em]">Check In</label>
                                        <input
                                            type="date"
                                            className="w-full pb-2 border-b border-stone-200 focus:border-amber-600 outline-none font-serif text-lg bg-transparent"
                                            value={checkIn}
                                            onChange={e => setCheckIn(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em]">Check Out</label>
                                        <input
                                            type="date"
                                            className="w-full pb-2 border-b border-stone-200 focus:border-amber-600 outline-none font-serif text-lg bg-transparent"
                                            value={checkOut}
                                            onChange={e => setCheckOut(e.target.value)}
                                        />
                                    </div>

                                    <button
                                        onClick={handleBookNow}
                                        disabled={!checkIn || !checkOut}
                                        className="w-full py-4 bg-zinc-900 text-white font-bold uppercase tracking-[0.2em] text-xs hover:bg-amber-600 transition disabled:bg-gray-300 mt-4"
                                    >
                                        Reserve Now
                                    </button>
                                    <p className="text-[10px] text-center text-zinc-400 mt-4 italic">
                                        *Payment will be collected at the next step.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default RoomDetailPage;
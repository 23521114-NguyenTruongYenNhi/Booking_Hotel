// src/pages/HomePage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, ArrowRight, Star, CheckCircle } from 'lucide-react';
import { api } from '../api';
import { useBookingStore } from '../store/bookingStore';
import { RoomType, Room } from '../types';
import Header from '../components/Header';
import Footer from '../components/Footer';

const HomePage: React.FC = () => {
    const navigate = useNavigate();
    const { setSearchParams, setSelectedRoom } = useBookingStore();
    const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
    const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchForm, setSearchForm] = useState({ checkIn: '', checkOut: '', roomType: '', maxPrice: '' });

    useEffect(() => {
        const load = async () => {
            const data = await api.getRoomTypes();
            setRoomTypes(data.roomTypes);
        };
        load();
    }, []);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const params: any = { ...searchForm };
            Object.keys(params).forEach(key => !params[key] && delete params[key]);
            setSearchParams(params);
            const data = await api.searchRooms(params);
            setAvailableRooms(data.rooms);
            setTimeout(() => document.getElementById('search-results')?.scrollIntoView({ behavior: 'smooth' }), 100);
        } catch (error) { alert('Search failed. Please try again.'); } finally { setLoading(false); }
    };

    // Component Card Phòng (Style Tạp chí)
    const ArtsyRoomCard = ({ image, title, description, price, link, subtitle }: any) => (
        <Link to={link} className="group block cursor-pointer">
            <div className="relative overflow-hidden mb-8 aspect-[4/3] shadow-sm border border-stone-100">
                <img src={image} alt={title} className="w-full h-full object-cover transition duration-[1.5s] ease-in-out group-hover:scale-110" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition duration-500"></div>
            </div>

            <div className="flex flex-col items-center text-center px-4">
                <span className="text-[9px] font-sans uppercase tracking-[0.3em] text-amber-700 mb-3 font-bold opacity-0 group-hover:opacity-100 transition duration-500 translate-y-2 group-hover:translate-y-0">
                    {subtitle}
                </span>
                <h4 className="text-3xl font-serif text-zinc-900 leading-tight group-hover:text-amber-800 transition mb-4 font-light">
                    {title}
                </h4>
                <div className="w-8 h-[1px] bg-zinc-200 mb-4 group-hover:w-16 group-hover:bg-amber-600 transition-all duration-500"></div>
                <p className="text-zinc-500 text-sm font-light line-clamp-2 mb-6 leading-relaxed max-w-xs mx-auto">
                    {description}
                </p>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-900 border-b border-transparent group-hover:border-zinc-900 transition pb-1">
                    Book from {Number(price).toLocaleString()}
                </div>
            </div>
        </Link>
    );

    return (
        <div className="min-h-screen bg-white font-sans text-zinc-900 flex flex-col">
            <Header />

            <main className="flex-grow">
                {/* --- HERO SECTION (FULL SCREEN) --- */}
                <div className="relative h-screen w-full overflow-hidden">
                    <img
                        src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1920&q=80"
                        alt="Hero"
                        className="w-full h-full object-cover animate-fade-in"
                    />
                    {/* Dark Overlay 40% để chữ rõ hơn */}
                    <div className="absolute inset-0 bg-black/40" />

                    {/* Content căn giữa - Dời lên trên một chút để nhường chỗ cho Search Bar ở dưới */}
                    <div className="absolute inset-0 flex flex-col justify-center items-center text-center text-white px-4 pb-32">
                        <div className="flex space-x-3 mb-6 opacity-90">
                            {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-white text-white" />)}
                        </div>

                        <span className="block text-[10px] md:text-xs font-sans uppercase tracking-[0.5em] mb-4 text-white/90 font-bold">
                            GrandView Hotel Saigon
                        </span>

                        {/* Text thay đổi theo yêu cầu: Phù hợp với việc đặt phòng */}
                        <h2 className="text-5xl md:text-7xl lg:text-8xl font-serif font-thin leading-none drop-shadow-xl tracking-tight">
                            Find Your <br /> <span className="italic font-light text-amber-50">Perfect Stay.</span>
                        </h2>

                        <p className="text-sm font-light tracking-widest uppercase mt-6 text-white/80 max-w-md mx-auto">
                            Experience luxury accommodation in the heart of the city
                        </p>
                    </div>

                    {/* --- SEARCH WIDGET (Đặt ngay bên trong Hero, nằm sát đáy) --- */}
                    <div className="absolute bottom-0 left-0 right-0 z-20 pb-12 px-6">
                        <div className="max-w-6xl mx-auto bg-white/95 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.2)] p-6 md:p-8 rounded-sm border-t-4 border-amber-700">
                            <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-7 gap-6 items-end">
                                <div className="md:col-span-2 space-y-2">
                                    <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-[0.2em] ml-1">Check In</label>
                                    <input type="date" className="w-full pb-2 border-b border-zinc-300 focus:border-amber-700 outline-none font-serif text-lg text-zinc-900 bg-transparent transition-colors" required value={searchForm.checkIn} onChange={e => setSearchForm({ ...searchForm, checkIn: e.target.value })} />
                                </div>
                                <div className="md:col-span-2 space-y-2">
                                    <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-[0.2em] ml-1">Check Out</label>
                                    <input type="date" className="w-full pb-2 border-b border-zinc-300 focus:border-amber-700 outline-none font-serif text-lg text-zinc-900 bg-transparent transition-colors" required value={searchForm.checkOut} onChange={e => setSearchForm({ ...searchForm, checkOut: e.target.value })} />
                                </div>
                                <div className="md:col-span-2 space-y-2">
                                    <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-[0.2em] ml-1">Guests & Suite</label>
                                    <select className="w-full pb-2 border-b border-zinc-300 focus:border-amber-700 outline-none font-serif text-lg text-zinc-900 bg-transparent transition-colors" value={searchForm.roomType} onChange={e => setSearchForm({ ...searchForm, roomType: e.target.value })}>
                                        <option value="">All Suites</option>
                                        {roomTypes.map(rt => <option key={rt.id} value={rt.name}>{rt.name}</option>)}
                                    </select>
                                </div>
                                <div className="md:col-span-1">
                                    <button type="submit" disabled={loading} className="w-full h-[50px] bg-zinc-900 text-white hover:bg-amber-700 transition duration-500 text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center shadow-lg">
                                        {loading ? '...' : 'Search'}
                                    </button>
                                </div>
                            </form>

                            {/* Dòng chữ đảm bảo giá tốt nhất */}
                            <div className="mt-4 flex items-center justify-center md:justify-start space-x-2 text-amber-700 opacity-80">
                                <CheckCircle className="w-3 h-3" />
                                <span className="text-[9px] font-bold uppercase tracking-widest">Best Rate Guarantee when booking directly</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- COLLECTIONS --- */}
                <div id="search-results" className="max-w-[1600px] mx-auto px-6 md:px-12 py-32">
                    <div className="mb-24 flex flex-col items-center text-center">
                        <span className="text-[10px] font-bold tracking-[0.4em] uppercase text-amber-700 mb-6 block">
                            Our Rooms
                        </span>
                        <h3 className="text-5xl md:text-6xl font-serif text-zinc-900 font-thin mb-8">
                            {availableRooms.length > 0 ? 'Available Suites' : 'The Collection'}
                        </h3>
                        <div className="w-px h-20 bg-zinc-200"></div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-16 gap-y-24">
                        {availableRooms.length > 0 ? (
                            availableRooms.map(room => (
                                <ArtsyRoomCard
                                    key={room.id} link={`/rooms/${room.roomType?.id}`} image={room.roomType?.images?.[0]}
                                    title={room.roomType?.name} subtitle={`Suite ${room.roomNumber}`}
                                    description={room.roomType?.description} price={room.roomType?.basePrice}
                                />
                            ))
                        ) : (
                            roomTypes.map((rt) => (
                                <ArtsyRoomCard
                                    key={rt.id} link={`/rooms/${rt.id}`} image={rt.images[0]}
                                    title={rt.name} subtitle={`Capacity: ${rt.capacity}`}
                                    description={rt.description} price={rt.basePrice}
                                />
                            ))
                        )}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default HomePage;
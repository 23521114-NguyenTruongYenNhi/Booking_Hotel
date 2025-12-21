import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import {
    Check, Users, Maximize, Wifi, Tv, Coffee, ArrowLeft, Star,
    ShieldCheck, MapPin, Clock, Ban, CheckCircle, Phone, Mail,
    Facebook, Instagram, Twitter, ArrowRight, Wind, Briefcase, Sofa, Waves, Calendar, Info
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

// Mapping ảnh theo loại phòng
const ROOM_SPECIFIC_IMAGES: Record<string, string[]> = {
    'Standard Double': ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=2070', 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?q=80&w=2070', 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=2070'],
    'Superior Twin': ['https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?q=80&w=2070', 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=2070', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=2070'],
    'Deluxe Ocean View': ['https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=2070', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?q=80&w=2070', 'https://images.unsplash.com/photo-1455587734955-081b22074882?q=80&w=2070'],
    'Family Triple': ['https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?q=80&w=2070', 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=2070', 'https://images.unsplash.com/photo-1540518614846-7eded433c457?q=80&w=2070'],
    'Junior Suite': ['https://images.unsplash.com/photo-1591088398332-8a7791972843?q=80&w=2070', 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?q=80&w=2070', 'https://images.unsplash.com/photo-1554995207-c18c203602cb?q=80&w=2070']
};

const RoomDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const today = new Date().toISOString().split('T')[0];

    // Refs để mở lịch ngay lập tức
    const checkInInputRef = useRef<HTMLInputElement>(null);
    const checkOutInputRef = useRef<HTMLInputElement>(null);

    const [roomType, setRoomType] = useState<any | null>(null);
    const [activeImage, setActiveImage] = useState(0);
    const [loading, setLoading] = useState(true);

    const [bookingParams, setBookingParams] = useState({ checkIn: '', checkOut: '' });
    const [availableRooms, setAvailableRooms] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [hasChecked, setHasChecked] = useState(false);
    const formatDisplayDate = (dateStr: string) => {
        if (!dateStr) return 'DD/MM/YYYY';
        const [y, m, d] = dateStr.split('-');
        return `${d}/${m}/${y}`;
    };

    useEffect(() => {
        window.scrollTo(0, 0);
        const loadRoom = async () => {
            try {
                const data = await api.getRoomTypes();
                const list = Array.isArray(data) ? data : (data.roomTypes || []);
                const found = list.find((rt: any) => rt.id === id);
                if (found) setRoomType(found);
            } catch (error) { console.error("Error:", error); }
            finally { setLoading(false); }
        };
        loadRoom();
    }, [id]);

    const handleCheckAvailability = async () => {
        if (!bookingParams.checkIn || !bookingParams.checkOut) {
            alert("Please select both Check-in and Check-out dates.");
            return;
        }
        if (new Date(bookingParams.checkIn) >= new Date(bookingParams.checkOut)) {
            alert("Check-out date must be after Check-in date.");
            return;
        }

        setIsSearching(true);
        setHasChecked(false);
        try {
            const response = await api.searchRooms({
                checkIn: bookingParams.checkIn,
                checkOut: bookingParams.checkOut,
                guests: roomType.capacity.toString()
            });

            const allRooms = Array.isArray(response) ? response : (response.rooms || []);
            const filtered = allRooms.filter((r: any) => r.roomType?.id === id);

            setAvailableRooms(filtered);
            setHasChecked(true);
        } catch (error) {
            console.error("Search failed:", error);
            alert("Could not search for rooms. Please try again.");
        } finally {
            setIsSearching(false);
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-stone-50"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600"></div></div>;
    if (!roomType) return <div className="min-h-screen flex flex-col items-center justify-center font-sans"><button onClick={() => navigate('/')}>Back Home</button></div>;

    const priceVND = Number(roomType.basePrice) < 1000 ? Number(roomType.basePrice) * 25000 : Number(roomType.basePrice);
    const amenitiesList = Array.isArray(roomType.amenities) ? roomType.amenities : JSON.parse(roomType.amenities || "[]");
    const mappedImages = ROOM_SPECIFIC_IMAGES[Object.keys(ROOM_SPECIFIC_IMAGES).find(k => roomType.name.includes(k)) || 'Standard Double'];

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900 flex flex-col">
            <header className="bg-white border-b border-stone-200 py-4 px-6 md:px-12 flex justify-between items-center sticky top-0 z-40 shadow-sm">
                <BrandLogo variant="dark" size="sm" />
                <button onClick={() => navigate('/')} className="flex items-center text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-zinc-900 transition-colors">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Collections
                </button>
            </header>

            <main className="flex-grow">
                {/* 1. GALLERY */}
                <div className="bg-zinc-100 py-8 px-6">
                    <div className="max-w-7xl mx-auto">
                        <div className="relative h-[50vh] md:h-[65vh] w-full rounded-sm overflow-hidden shadow-lg mb-4">
                            <img src={mappedImages[activeImage]} alt="" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60"></div>
                            <div className="absolute bottom-6 left-6 text-white z-10">
                                <span className="bg-amber-600 px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-sm mb-2 inline-block">Featured Room</span>
                                <h1 className="text-4xl md:text-5xl font-serif">{roomType.name}</h1>
                            </div>
                        </div>
                        <div className="grid grid-cols-6 gap-2">
                            {mappedImages.map((img, idx) => (
                                <div key={idx} onClick={() => setActiveImage(idx)} className={`h-16 cursor-pointer border-2 transition-all ${activeImage === idx ? 'border-amber-600' : 'border-transparent opacity-70'}`}>
                                    <img src={img} className="w-full h-full object-cover" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 2. MAIN DETAILS */}
                <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
                    <div className="lg:col-span-2 space-y-12">
                        <section className="grid grid-cols-3 gap-6 border-b pb-8">
                            <div className="flex items-center"><Users className="w-5 h-5 mr-3 text-amber-600" /> <div><p className="text-[10px] font-bold text-zinc-400 uppercase">Capacity</p><p className="text-sm font-medium">{roomType.capacity} Pax</p></div></div>
                            <div className="flex items-center"><Maximize className="w-5 h-5 mr-3 text-amber-600" /> <div><p className="text-[10px] font-bold text-zinc-400 uppercase">Size</p><p className="text-sm font-medium">{roomType.sizeSqm || roomType.size_sqm} m²</p></div></div>
                            <div className="flex items-center"><Star className="w-5 h-5 mr-3 text-amber-600" /> <div><p className="text-[10px] font-bold text-zinc-400 uppercase">View</p><p className="text-sm font-medium">Included</p></div></div>
                        </section>

                        <section className="space-y-4">
                            <h3 className="text-xl font-serif font-bold flex items-center gap-2"><Info className="w-5 h-5 text-amber-600" /> Room Overview</h3>
                            <p className="text-zinc-600 leading-relaxed font-light text-justify whitespace-pre-line">{roomType.description}</p>
                        </section>

                        <section className="space-y-6 border-t pt-8">
                            <h3 className="text-xl font-serif font-bold">Amenities & Facilities</h3>
                            <div className="grid grid-cols-2 gap-4">
                                {amenitiesList.map((item: string, i: number) => (
                                    <div key={i} className="flex items-center text-sm text-zinc-600"><CheckCircle className="w-4 h-4 mr-3 text-amber-600" /> {item}</div>
                                ))}
                            </div>
                        </section>

                        {/* POLICIES SECTION */}
                        <section className="bg-stone-100 p-8 rounded-sm border border-stone-200 space-y-8 mt-8">
                            <h3 className="text-xl font-serif font-bold border-b border-stone-300 pb-4">Hotel Policies</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div className="flex items-start">
                                        <Clock className="w-5 h-5 mr-3 text-amber-600 mt-0.5" />
                                        <div><p className="text-xs font-bold uppercase text-zinc-500">Check-in / Out</p><p className="text-sm mt-1">Check-in: 14:00 PM / Check-out: 12:00 PM</p></div>
                                    </div>
                                    <div className="flex items-start">
                                        <Users className="w-5 h-5 mr-3 text-amber-600 mt-0.5" />
                                        <div><p className="text-xs font-bold uppercase text-zinc-500">Children</p><p className="text-sm mt-1">Children under 6 stay free with existing bedding.</p></div>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-start"><Ban className="w-5 h-5 mr-3 text-red-500 mt-0.5" /><div><p className="text-xs font-bold uppercase text-zinc-500">Smoking & Pets</p><p className="text-sm mt-1">Non-smoking rooms. No pets allowed.</p></div></div>
                                    <div className="flex items-start"><ShieldCheck className="w-5 h-5 mr-3 text-green-600 mt-0.5" /><div><p className="text-xs font-bold uppercase text-zinc-500">Cancellation</p><p className="text-sm mt-1">Free cancellation up to 48h before arrival.</p></div></div>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* BOOKING CARD */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-8 shadow-2xl rounded-sm border-t-4 border-amber-600 sticky top-28 space-y-6">
                            <div className="pb-4 border-b border-dashed">
                                <span className="text-[10px] font-bold uppercase text-zinc-400">Starting Rate</span>
                                <div className="text-2xl font-serif font-bold text-zinc-900 mt-1">{priceVND.toLocaleString()} ₫ <span className="text-xs font-normal">/ night</span></div>
                            </div>

                            <div className="space-y-4">
                                <div className="relative group cursor-pointer"
                                    onClick={() => checkInInputRef.current?.showPicker()}>
                                    <label className="text-[10px] font-bold uppercase text-zinc-400 mb-1 block group-hover:text-amber-600 transition-colors">Check-in</label>
                                    <div className="relative">
                                        <input
                                            ref={checkInInputRef}
                                            type="date"
                                            min={today}
                                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-20"
                                            onChange={(e) => setBookingParams({ ...bookingParams, checkIn: e.target.value })}
                                        />
                                        <div className="w-full px-4 py-3 bg-stone-50 border border-stone-200 text-sm rounded-sm flex justify-between items-center relative z-10">
                                            <span className={bookingParams.checkIn ? "text-zinc-900" : "text-zinc-400"}>
                                                {formatDisplayDate(bookingParams.checkIn)}
                                            </span>
                                            <Calendar className="w-4 h-4 text-zinc-400" />
                                        </div>
                                    </div>
                                </div>

                                <div className="relative group cursor-pointer"
                                    onClick={() => checkOutInputRef.current?.showPicker()}>
                                    <label className="text-[10px] font-bold uppercase text-zinc-400 mb-1 block group-hover:text-amber-600 transition-colors">Check-out</label>
                                    <div className="relative">
                                        <input
                                            ref={checkOutInputRef}
                                            type="date"
                                            min={bookingParams.checkIn || today}
                                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-20"
                                            onChange={(e) => setBookingParams({ ...bookingParams, checkOut: e.target.value })}
                                        />
                                        <div className="w-full px-4 py-3 bg-stone-50 border border-stone-200 text-sm rounded-sm flex justify-between items-center relative z-10">
                                            <span className={bookingParams.checkOut ? "text-zinc-900" : "text-zinc-400"}>
                                                {formatDisplayDate(bookingParams.checkOut)}
                                            </span>
                                            <Calendar className="w-4 h-4 text-zinc-400" />
                                        </div>
                                    </div>
                                </div>

                                <button onClick={handleCheckAvailability} disabled={isSearching} className="w-full py-4 bg-zinc-900 text-white font-bold uppercase text-xs tracking-widest hover:bg-amber-600 transition-all rounded-sm shadow-md">
                                    {isSearching ? 'Checking...' : 'Check Availability'}
                                </button>
                            </div>

                            {/* RESULTS AREA */}
                            {hasChecked && (
                                <div className="pt-6 border-t border-stone-100 animate-in fade-in slide-in-from-top-2">
                                    <p className="text-[10px] font-bold uppercase text-zinc-400 mb-3 tracking-widest">Select Room Number:</p>
                                    {availableRooms.length > 0 ? (
                                        <div className="grid grid-cols-3 gap-2">
                                            {availableRooms.map((room) => (
                                                <button key={room.id}
                                                    /* --- THÊM roomNumber VÀO URL --- */
                                                    onClick={() => navigate(`/booking?roomId=${room.id}&roomNumber=${room.roomNumber}&roomName=${encodeURIComponent(roomType.name)}&price=${priceVND}&checkIn=${bookingParams.checkIn}&checkOut=${bookingParams.checkOut}`)}
                                                    className="py-2 border border-zinc-200 text-xs font-bold hover:bg-green-600 hover:text-white transition-all rounded-sm flex flex-col items-center shadow-sm">
                                                    <span className="text-[8px] opacity-60">ROOM</span>
                                                    {room.roomNumber}
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-red-500 italic">No rooms left for these dates.</p>
                                    )}
                                </div>
                            )}

                            <div className="space-y-2 pt-4 border-t border-stone-100 text-[10px] font-bold text-zinc-500 uppercase flex flex-col gap-2">
                                <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Free Cancellation</div>
                                <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Breakfast Included</div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* FOOTER */}
            <footer className="bg-zinc-900 text-white pt-16 pb-8 border-t border-zinc-800">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                    <div className="col-span-1">
                        <BrandLogo variant="light" size="md" />
                        <p className="mt-6 text-zinc-400 text-sm leading-relaxed">GrandView Hotel offers quality accommodation at affordable prices. Experience the warmth of our hospitality.</p>
                        <div className="flex gap-4 mt-6">
                            <a href="#" className="text-zinc-500 hover:text-white transition"><Facebook className="w-5 h-5" /></a>
                            <a href="#" className="text-zinc-500 hover:text-white transition"><Instagram className="w-5 h-5" /></a>
                            <a href="#" className="text-zinc-500 hover:text-white transition"><Twitter className="w-5 h-5" /></a>
                        </div>
                    </div>
                    <div>
                        <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-6">Quick Links</h4>
                        <ul className="space-y-3 text-sm text-zinc-300">
                            <li><a href="/" className="hover:text-amber-500 transition">Home</a></li>
                            <li><a href="/#rooms" className="hover:text-amber-500 transition">Rooms & Suites</a></li>
                            <li><a href="/#about" className="hover:text-amber-500 transition">About Us</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-6">Support</h4>
                        <ul className="space-y-3 text-sm text-zinc-300">
                            <li><a href="#" className="hover:text-amber-500 transition">Contact Us</a></li>
                            <li><a href="#" className="hover:text-amber-500 transition">Privacy Policy</a></li>
                            <li><a href="#" className="hover:text-amber-500 transition">Terms & Conditions</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-6">Contact Us</h4>
                        <ul className="space-y-4 text-sm text-zinc-300">
                            <li className="flex items-start"><MapPin className="w-4 h-4 mr-3 text-amber-600 mt-1" /><span>123 Heritage Blvd, District 1,<br />Ho Chi Minh City, Vietnam</span></li>
                            <li className="flex items-center"><Phone className="w-4 h-4 mr-3 text-amber-600" /><span>+84 28 3823 4567</span></li>
                            <li className="flex items-center"><Mail className="w-4 h-4 mr-3 text-amber-600" /><span>reservations@grandview.com</span></li>
                        </ul>
                    </div>
                </div>
                <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-white/10 text-center">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-widest">© 2025 GrandView Hotel. All rights reserved.</span>
                </div>
            </footer>
        </div>
    );
};
// TÌM ĐOẠN CUỐI FILE VÀ SỬA GIỐNG HỆT NHƯ SAU:
const DateInput = ({ label, name, value, onChange, min }: any) => ( // <--- PHẢI CÓ 'min' Ở ĐÂY
    <div className="space-y-1.5 text-left">
        <label className="text-[9px] font-bold uppercase text-zinc-400 tracking-widest ml-1">{label}</label>
        <input 
            type="date" 
            name={name} 
            value={value} 
            onChange={onChange} 
            min={min} // <--- GÁN GIÁ TRỊ VÀO ĐÂY
            className="w-full p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-bold outline-none uppercase h-[44px]" 
        />
    </div>
);
export default RoomDetailPage;
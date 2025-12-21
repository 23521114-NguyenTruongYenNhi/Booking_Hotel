import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Calendar, User, Wifi, Tv, Coffee, ArrowRight, Star,
    Utensils, Smile, Car, ShieldCheck, Phone, Mail,
    Facebook, Instagram, Twitter, MapPin, CheckCircle, Tag, Maximize, ArrowLeft,
    Search, X, FileText, AlertCircle, Trash2, Shield, Clock, Heart, Lock, 
    CreditCard, Home, CheckCircle2, Sparkles, Users, Bed, ShieldAlert, MessageSquare,
    Loader2, Calculator // <--- THÊM 2 ICON NÀY VÀO ĐÂY
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { api } from '../api';
// --- 1. CONFIG: IMAGE MAPPING ---
const ROOM_SPECIFIC_IMAGES: Record<string, string> = {
    'Standard Double': 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=2070',
    'Superior Twin': 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?q=80&w=2070',
    'Deluxe Ocean': 'https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=2070',
    'Family Triple': 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?q=80&w=2070',
    'Junior Suite': 'https://images.unsplash.com/photo-1591088398332-8a7791972843?q=80&w=2070',
};

const HomePage: React.FC = () => {
    const [showConfirm, setShowConfirm] = useState(false); // Dùng để hiện popup xác nhận hủy

    const navigate = useNavigate();
    const checkInRef = useRef<HTMLInputElement>(null);
    const checkOutRef = useRef<HTMLInputElement>(null);

    const [displayMode, setDisplayMode] = useState<'types' | 'rooms'>('types');
    const [dataList, setDataList] = useState<any[]>([]);
    const [groupedRooms, setGroupedRooms] = useState<Record<string, any[]>>({});
    const [loading, setLoading] = useState(true);
    const [searchParams, setSearchParams] = useState({ checkIn: '', checkOut: '', guests: '2' });

// Lookup & Cancellation States
    const [isLookupOpen, setIsLookupOpen] = useState(false);
    const [showCancelConfirm, setShowCancelConfirm] = useState(false); // FIX: Đã khai báo ở đây
    const [lookupCode, setLookupCode] = useState('');
    const [lookupResult, setLookupResult] = useState<any>(null);
    const [lookupLoading, setLookupLoading] = useState(false);
    const [lookupMessage, setLookupMessage] = useState('');
    const today = new Date().toISOString().split('T')[0];
    const formatDateDisplay = (isoDate: string) => {
        if (!isoDate) return '';
        const [year, month, day] = isoDate.split('-');
        return `${day}/${month}/${year}`;
    };

    const formatPrice = (price: any) => {
        const numPrice = Number(price) || 0;
        return numPrice.toLocaleString('vi-VN') + ' ₫';
    };
    const [promotions, setPromotions] = useState<any[]>([]);

useEffect(() => {
    const fetchPromos = async () => {
        try {
            const data = await api.getPublicPromotions();
            setPromotions(data);
        } catch (err) { console.error(err); }
    };
    fetchPromos();
    loadRoomTypes();
}, []);
    // Refund logic: 48h before check-in
    const checkRefundEligibility = (checkInDate: string) => {
        if (!checkInDate) return false;
        const checkIn = new Date(checkInDate);
        const now = new Date();
        return (checkIn.getTime() - now.getTime()) / (1000 * 3600) >= 48;
    };

    const getRoomImage = (type: any) => {
        const name = type.name || "";
        if (name.includes('Ocean')) return ROOM_SPECIFIC_IMAGES['Deluxe Ocean'];
        if (name.includes('Twin')) return ROOM_SPECIFIC_IMAGES['Superior Twin'];
        if (name.includes('Family')) return ROOM_SPECIFIC_IMAGES['Family Triple'];
        if (name.includes('Suite')) return ROOM_SPECIFIC_IMAGES['Junior Suite'];
        return ROOM_SPECIFIC_IMAGES['Standard Double'];
    };

    useEffect(() => { loadRoomTypes(); }, []);

    const loadRoomTypes = async () => {
        setLoading(true);
        try {
            const data = await api.getRoomTypes();
            setDataList(Array.isArray(data) ? data : (data.roomTypes || []));
            setDisplayMode('types');
        } catch (error) { console.error("Error loading room types"); }
        finally { setLoading(false); }
    };

    const handleSearch = async () => {
        setLoading(true);
        try {
            const data = await api.searchRooms(searchParams);
            const list = Array.isArray(data) ? data : (data.rooms || []);
            const groups: Record<string, any[]> = {};
            list.forEach((r: any) => {
                const tId = r.roomType?.id || 'unknown';
                if (!groups[tId]) groups[tId] = [];
                groups[tId].push(r);
            });
            setGroupedRooms(groups);
            setDisplayMode('rooms');
            document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' });
        } catch (error) { alert("Search failed."); }
        finally { setLoading(false); }
    };

   const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupCode.trim()) return;

    setLookupLoading(true);
    setLookupMessage(''); // Xóa thông báo cũ
    setLookupResult(null); // Xóa kết quả cũ

    try {
        const res = await api.getBookingByCode(lookupCode.toUpperCase());
        
        // Nếu API trả về dữ liệu hợp lệ
        if (res && res.id) {
            setLookupResult(res);
        } else {
            // Trường hợp 200 OK nhưng không có dữ liệu
            setLookupMessage('The provided Registry ID does not exist in our protocol.');
        }
    } catch (error: any) {
        // Trường hợp lỗi 404 hoặc lỗi hệ thống
        if (error.response?.status === 404) {
            setLookupMessage('No record found for this Reference ID. Please verify your entry.');
        } else {
            setLookupMessage('Registry Validation Failed. Please contact Front Desk.');
        }
    } finally {
        setLookupLoading(false);
    }
};

    const handleCancelBooking = async () => {
        if (!lookupResult || !window.confirm("Cancel this reservation?")) return;
        try {
            await api.cancelBooking(lookupResult.id);
            alert("Reservation cancelled.");
            setLookupResult({ ...lookupResult, status: 'cancelled' });
        } catch (error) { alert("Failed."); }
    };

    const handleBookNow = (room: any) => {
        const type = room.roomType || {};
        // TRUYỀN THÊM roomNumber SANG TRANG ĐẶT PHÒNG
        navigate(`/booking?roomId=${room.id}&roomNumber=${room.roomNumber}&roomName=${encodeURIComponent(type.name)}&price=${type.basePrice}&checkIn=${searchParams.checkIn}&checkOut=${searchParams.checkOut}`);
    };

    const handleViewDetails = (typeId: string) => { if (typeId) navigate(`/rooms/${typeId}`); };

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900 selection:bg-amber-100 relative">
{/* LOOKUP MODAL - PHIÊN BẢN CÂN ĐỐI & CHI TIẾT NHẤT */}
{isLookupOpen && (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/98 backdrop-blur-xl animate-in fade-in duration-500">
        <div className="bg-white w-full max-w-4xl shadow-[0_0_100px_rgba(0,0,0,0.4)] rounded-none overflow-hidden flex flex-col max-h-[92vh] border border-zinc-200">
            
            {/* 1. Header Folio */}
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
                <div className="text-left">
                    <h3 className="text-xl font-serif font-black text-zinc-900 tracking-tighter uppercase">Reservation Folio</h3>
                    <p className="text-[8px] font-black uppercase tracking-[0.4em] text-zinc-400 mt-1">Ruby Collection • Billing Registry</p>
                </div>
                <button onClick={() => { setIsLookupOpen(false); setLookupResult(null); setShowCancelConfirm(false); setLookupMessage(''); }} className="p-2 hover:bg-zinc-200 transition-all rounded-full">
                    <X className="w-5 h-5 text-zinc-400" />
                </button>
            </div>

            <div className="p-8 flex-1 overflow-y-auto custom-scrollbar bg-[#FDFDFD]">
                {/* Search Protocol */}
                <form onSubmit={handleLookup} className="max-w-md mx-auto mb-10">
                    <div className="flex gap-0 border border-zinc-900 shadow-lg">
                        <input 
                            type="text" 
                            placeholder="INPUT BOOKING ID (E.G. BK-1718...)" 
                            className="flex-1 pl-4 py-3 outline-none text-xs font-mono uppercase font-bold tracking-widest" 
                            value={lookupCode} 
                            onChange={(e) => setLookupCode(e.target.value.toUpperCase())} 
                        />
                        <button type="submit" disabled={lookupLoading} className="px-6 bg-zinc-900 text-white font-black uppercase text-[10px] tracking-widest hover:bg-amber-600 transition-all">
                            {lookupLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Validate"}
                        </button>
                    </div>
                </form>

                {/* --- PHẦN HIỂN THỊ THÔNG BÁO LỖI (NEW) --- */}
                {lookupMessage && !lookupResult && (
                    <div className="max-w-md mx-auto mb-10 p-6 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-4 animate-in fade-in zoom-in-95 duration-500">
                        <div className="p-2 bg-rose-600 rounded-xl shadow-lg shadow-rose-200">
                            <AlertCircle className="w-5 h-5 text-white" />
                        </div>
                        <div className="text-left">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-rose-900 mb-1">Registry Not Found</p>
                            <p className="text-[11px] text-rose-600 font-medium leading-relaxed italic">
                                "{lookupMessage}"
                            </p>
                        </div>
                    </div>
                )}

                {lookupResult && (() => {
                    const netBase = Math.round(Number(lookupResult.totalPrice) / 1.13);
                    const taxAndService = Number(lookupResult.totalPrice) - netBase;
                    const discount = Number(lookupResult.discountAmount || 0);
                    const grossBase = netBase + discount;

                    return (
                        <div className="animate-in fade-in slide-in-from-bottom-2 duration-700 space-y-8">
                            
                            {/* TẦNG 1: IDENTITY & ACCOMMODATION (GRID 3 CỘT CHO CÂN ĐỐI) */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                                <div className="space-y-3">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-amber-600 flex items-center gap-2"><User className="w-3 h-3" /> Guest Identity</p>
                                    <div className="p-4 bg-zinc-50 border border-zinc-100 rounded-xl space-y-2">
                                        <p className="text-[11px] font-black text-zinc-900 uppercase">{lookupResult.fullName || lookupResult.customer?.fullName}</p>
                                        <p className="text-[10px] text-zinc-500 font-medium">{lookupResult.email || lookupResult.customer?.email}</p>
                                        <p className="text-[10px] text-zinc-500 font-medium">{lookupResult.phone || lookupResult.customer?.phone}</p>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-amber-600 flex items-center gap-2"><Home className="w-3 h-3" /> Suite Detail</p>
                                    <div className="p-4 bg-zinc-900 text-white rounded-xl space-y-2 relative overflow-hidden">
                                        <p className="text-[11px] font-black text-amber-400 uppercase">Unit {lookupResult.room?.roomNumber || 'TBA'}</p>
                                        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-tighter">{lookupResult.room?.roomType?.name}</p>
                                        <p className="text-[9px] text-zinc-500 font-mono italic">{formatDateDisplay(lookupResult.checkInDate)} — {formatDateDisplay(lookupResult.checkOutDate)}</p>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-amber-600 flex items-center gap-2"><Tag className="w-3 h-3" /> Registry Status</p>
                                    <div className="p-4 bg-zinc-50 border border-zinc-100 rounded-xl flex flex-col justify-center items-center h-[82px]">
                                        <span className="text-[10px] font-black uppercase px-4 py-1.5 bg-emerald-600 text-white rounded-full shadow-sm">{lookupResult.status}</span>
                                        <p className="text-[8px] text-zinc-400 mt-2 font-bold">ID: {lookupResult.bookingCode}</p>
                                    </div>
                                </div>
                            </div>

                            {/* TẦNG 2: SERVICES & REQUESTS */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                                <div className="space-y-3">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-2"><Sparkles className="w-3 h-3" /> Service Enhancements</p>
                                    <div className="border border-zinc-100 rounded-xl overflow-hidden shadow-sm">
                                        {lookupResult.services?.length > 0 ? (
                                            lookupResult.services.map((s: any) => (
                                                <div key={s.id} className="flex justify-between items-center p-3 bg-white border-b last:border-0 border-zinc-50">
                                                    <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-tight">{s.name}</span>
                                                    <span className="text-[10px] font-mono font-bold text-zinc-900">{formatPrice(s.price)}</span>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-4 text-[10px] italic text-zinc-300 bg-zinc-50/30 text-center">No additional services selected.</div>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-2"><MessageSquare className="w-3 h-3" /> Registry Notes</p>
                                    <div className="p-4 bg-amber-50/30 border border-amber-100 rounded-xl h-full min-h-[80px] relative">
                                        <p className="text-[11px] text-zinc-600 italic leading-relaxed">
                                            {lookupResult.specialRequests ? `"${lookupResult.specialRequests}"` : "No specific dietary or suite requests logged."}
                                        </p>
                                        <FileText className="absolute right-3 bottom-3 w-4 h-4 text-amber-200 opacity-20" />
                                    </div>
                                </div>
                            </div>

                            {/* TẦNG 3: ACCOUNTING PROTOCOL */}
                            <div className="pt-6 border-t border-dashed border-zinc-200 text-left">
                                <p className="text-[9px] font-black uppercase tracking-widest text-amber-600 mb-6 flex items-center gap-2"><Calculator className="w-3.5 h-3.5" /> Settlement Ledger</p>
                                <div className="bg-zinc-50/50 p-6 rounded-2xl border border-zinc-100 space-y-4">
                                    <div className="flex justify-between items-center text-[11px]">
                                        <span className="text-zinc-500 italic">Base Accommodation & Services</span>
                                        <span className="font-mono font-bold text-zinc-900">{formatPrice(grossBase)}</span>
                                    </div>

                                    {discount > 0 && (
                                        <div className="flex justify-between items-center p-3 bg-emerald-50 border-l-4 border-emerald-500 rounded-r-lg">
                                            <div className="flex flex-col">
                                                <span className="text-[9px] font-black text-emerald-800 uppercase flex items-center gap-1.5"><Tag className="w-3 h-3" /> Yield Applied</span>
                                                <span className="text-[8px] text-emerald-600 font-bold uppercase opacity-70">Code: {lookupResult.promoCode}</span>
                                            </div>
                                            <span className="text-[11px] font-mono font-black text-emerald-600">-{formatPrice(discount)}</span>
                                        </div>
                                    )}

                                    <div className="bg-zinc-900 text-white p-4 rounded-xl flex justify-between items-center shadow-md relative overflow-hidden">
                                        <div className="relative z-10">
                                            <p className="text-[7px] font-black uppercase tracking-[0.2em] text-amber-500 mb-0.5">Net Base Amount</p>
                                            <p className="text-[9px] text-white/40 italic leading-none">After rewards, before tax</p>
                                        </div>
                                        <span className="text-xl font-black font-mono tracking-tighter relative z-10">{formatPrice(netBase)}</span>
                                        <ShieldCheck className="absolute right-[-10px] bottom-[-10px] w-16 h-16 opacity-5" />
                                    </div>

                                    <div className="space-y-1.5 px-1 pt-2 border-t border-zinc-100">
                                        <div className="flex justify-between items-center text-[9px] font-black uppercase text-zinc-400 tracking-widest">
                                            <span>VAT & Luxury Svc Charge (13%)</span>
                                            <span className="text-zinc-900 font-mono">{formatPrice(taxAndService)}</span>
                                        </div>
                                        
                                        <div className="pt-6 mt-4 border-t border-zinc-900 flex justify-between items-end">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-400 leading-none">Final Settlement</span>
                                                <span className="text-[7px] text-zinc-300 font-bold uppercase mt-2 italic tracking-widest">Via Secure Registry Registry Protocol</span>
                                            </div>
                                            <span className="text-3xl font-serif font-black text-zinc-900 tabular-nums tracking-tighter">
                                                {formatPrice(lookupResult.totalPrice)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className={`p-6 border rounded-xl flex items-start gap-4 transition-all ${
                                checkRefundEligibility(lookupResult.checkInDate) ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'
                            }`}>
                                <div className={`p-2 rounded-full ${checkRefundEligibility(lookupResult.checkInDate) ? 'bg-emerald-600' : 'bg-rose-600'}`}>
                                    {checkRefundEligibility(lookupResult.checkInDate) ? <CheckCircle2 className="w-4 h-4 text-white" /> : <ShieldAlert className="w-4 h-4 text-white" />}
                                </div>
                                <div className="text-left">
                                    <p className={`text-[11px] font-black uppercase tracking-widest mb-0.5 ${checkRefundEligibility(lookupResult.checkInDate) ? 'text-emerald-800' : 'text-rose-800'}`}>
                                        {checkRefundEligibility(lookupResult.checkInDate) ? 'Refund Policy: Active' : 'Refund Policy: Expired'}
                                    </p>
                                    <p className="text-[10px] text-zinc-500 italic">48h cancellation window status.</p>
                                </div>
                            </div>

                            {['pending', 'confirmed'].includes(lookupResult.status) && (
                                <div className="pt-4">
                                    {!showCancelConfirm ? (
                                        <button onClick={() => setShowCancelConfirm(true)} className="w-full py-4 bg-zinc-900 text-white font-black uppercase text-[11px] tracking-[0.4em] hover:bg-rose-600 transition-all rounded-lg">Cancel Reservation</button>
                                    ) : (
                                        <div className="bg-zinc-100 p-6 border border-zinc-900 animate-in zoom-in-95 text-center space-y-4 rounded-xl">
                                            <p className="text-[11px] font-black uppercase text-zinc-900 italic">Confirm Irreversible Action?</p>
                                            <div className="flex gap-4">
                                                <button onClick={handleCancelBooking} className="flex-1 py-3 bg-rose-600 text-white font-black uppercase text-[9px] tracking-widest rounded-md">Confirm</button>
                                                <button onClick={() => setShowCancelConfirm(false)} className="flex-1 py-3 bg-zinc-300 text-zinc-900 font-black uppercase text-[9px] tracking-widest rounded-md">Keep Stay</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })()}
            </div>
            
            {/* Footer */}
            <div className="p-6 bg-zinc-50 border-t border-zinc-100 flex justify-between items-center">
                <p className="text-[8px] font-black text-zinc-300 uppercase tracking-widest">PCI-DSS Secure • Ruby Hotel Registry 2025</p>
                <button onClick={() => window.print()} className="px-6 py-2 bg-white border border-zinc-200 rounded-full text-[9px] font-black uppercase tracking-widest hover:bg-zinc-900 hover:text-white transition-all flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5" /> Print Folio
                </button>
            </div>
        </div>
    </div>
)}
{/* HERO */}
            <header className="relative h-[80vh] text-white">
                <div className="absolute inset-0"><img src="https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2070" alt="Ruby" className="w-full h-full object-cover" /><div className="absolute inset-0 bg-black/40"></div></div>
                <nav className="relative z-10 flex justify-between items-center px-6 md:px-12 py-6 max-w-7xl mx-auto border-b border-white/10">
                    <BrandLogo variant="light" size="md" />
                    <div className="hidden md:flex gap-8 text-sm font-bold uppercase tracking-wider items-center">
                        <a href="#rooms" className="hover:text-amber-400">Accommodations</a>
                        <button onClick={() => setIsLookupOpen(true)} className="px-6 py-2 bg-amber-500 text-zinc-900 hover:bg-white transition-all flex items-center gap-2 rounded-sm text-xs shadow-lg font-bold"><Search className="w-4 h-4" /> Find Booking</button>
                        <a href="#about" className="hover:text-amber-400">About</a>
                    </div>
                    <button onClick={() => navigate('/login')} className="px-5 py-2 border border-white/30 bg-white/10 backdrop-blur-sm hover:bg-white hover:text-zinc-900 transition-all text-xs font-bold uppercase tracking-wider rounded-sm flex items-center gap-2"><Shield className="w-4 h-4 text-amber-500" /> Employee Portal</button>
                </nav>
             {/* Container chính: flex-1 và justify-center sẽ lo phần căn giữa tổng thể */}
<div className="relative z-10 flex-1 flex flex-col justify-center items-center px-6 text-center">
    
    {/* Dùng margin-top âm nhẹ để tinh chỉnh độ cao theo ý muốn */}
    {/* -mt-10 là mức trung bình, nếu vẫn thấy cao bạn đổi thành -mt-5 hoặc mt-0 */}
    <div className="-mt-0 md:-mt-0"> 
        <span className="text-amber-400 font-bold tracking-[0.2em] uppercase text-xs mb-4 block">
            Welcome to Ruby
        </span>
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif mb-6 leading-tight tracking-tight">
            Comfort & Convenience <br /> 
            <span className="text-amber-100 italic">in the Heart of the City.</span>
        </h1>
        <p className="max-w-xl text-lg text-gray-100 font-light leading-relaxed mx-auto">
            Timeless architecture meets modern sophistication in District 1.
        </p>
    </div>
</div>
</header>

            {/* SEARCH BAR */}
            <div className="relative z-20 -mt-12 px-6 max-w-6xl mx-auto">
                <div className="bg-white p-4 shadow-2xl rounded-sm border-t-4 border-amber-500">
                    <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-zinc-100 text-left">
                        <div className="md:col-span-3 px-4 py-2 hover:bg-stone-50 cursor-pointer min-h-[60px] flex flex-col justify-center relative" onClick={() => checkInRef.current?.showPicker()}>
                            <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Check-in</label>
                            <div className="flex items-center"><Calendar className="w-4 h-4 text-zinc-400 mr-2" /><span className={`text-sm font-medium uppercase ${searchParams.checkIn ? 'text-zinc-900' : 'text-zinc-300'}`}>{searchParams.checkIn ? formatDateDisplay(searchParams.checkIn) : 'DD/MM/YYYY'}</span><input ref={checkInRef} type="date" min={today} className="absolute opacity-0" onChange={(e) => setSearchParams({ ...searchParams, checkIn: e.target.value })} /></div>
                        </div>
                        <div className="md:col-span-3 px-4 py-2 hover:bg-stone-50 cursor-pointer min-h-[60px] flex flex-col justify-center relative" onClick={() => checkOutRef.current?.showPicker()}>
                            <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Check-out</label>
                            <div className="flex items-center"><Calendar className="w-4 h-4 text-zinc-400 mr-2" /><span className={`text-sm font-medium uppercase ${searchParams.checkOut ? 'text-zinc-900' : 'text-zinc-300'}`}>{searchParams.checkOut ? formatDateDisplay(searchParams.checkOut) : 'DD/MM/YYYY'}</span><input ref={checkOutRef} type="date" min={searchParams.checkIn || today} className="absolute opacity-0" onChange={(e) => setSearchParams({ ...searchParams, checkOut: e.target.value })} /></div>
                        </div>
                        <div className="md:col-span-3 px-4 py-2 flex flex-col justify-center"><label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Guests</label><div className="flex items-center"><User className="w-4 h-4 text-zinc-400 mr-2" /><select className="w-full bg-transparent outline-none text-sm font-medium appearance-none cursor-pointer" onChange={(e) => setSearchParams({ ...searchParams, guests: e.target.value })} value={searchParams.guests}><option value="2">2 Adults</option><option value="1">1 Adult</option><option value="4">Family (4 Pax)</option></select></div></div>
                        <div className="md:col-span-3 pl-4 flex items-center"><button onClick={handleSearch} className="w-full h-full min-h-[60px] bg-zinc-900 text-white font-bold uppercase text-xs tracking-widest hover:bg-amber-600 transition-all shadow-md rounded-sm">{loading ? '...' : 'Search Availability'}</button></div>
                    </div>
                </div>
            </div>

            {/* ABOUT */}
            <section id="about" className="py-24 px-6 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center text-left">
                <div className="relative"><img src="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?q=80&w=2070" alt="Lobby" className="w-full rounded-sm shadow-lg" />
                    <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-sm shadow-xl border-t-4 border-amber-500 text-center min-w-[180px]">
                        <div className="flex items-center justify-center gap-1 mb-2">
                            <Star className="w-4 h-4 text-amber-500 fill-current" />
                            <Star className="w-4 h-4 text-amber-500 fill-current" />
                            <Star className="w-4 h-4 text-amber-500 fill-current" />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-900 block">Quality Certified</span>
                        <span className="text-[10px] text-zinc-500">3-Star Hotel</span>
                    </div>
                </div>
                <div><span className="text-amber-600 font-bold uppercase text-xs">Our Story</span><h2 className="text-3xl md:text-4xl font-serif mt-4 mb-6 leading-tight text-zinc-900">Your Home Away From Home</h2><p className="text-zinc-600 mb-8 leading-relaxed font-light">Experience the perfect blend of traditional elegance and modern hospitality in District 1.</p><button className="text-zinc-900 text-xs font-bold uppercase border-b-2 border-zinc-900 pb-1 hover:text-amber-600 transition-all">Read More</button></div>
            </section>
           {/* PROMOTIONS SECTION - CLEAN & MINIMALIST */}
{promotions.length > 0 && (
    <section className="py-24 bg-white border-y border-zinc-100">
        <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16 space-y-3">
                <h2 className="text-3xl md:text-4xl font-serif text-zinc-900 tracking-tight">Curated Privileges</h2>
                <div className="w-12 h-0.5 bg-amber-500 mx-auto"></div>
                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-[0.3em]">Exclusive registry rewards for our guests</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {promotions.map((promo) => (
                    <div key={promo.id} className="group border border-zinc-100 p-10 rounded-sm bg-zinc-50/30 hover:bg-white hover:shadow-2xl hover:border-transparent transition-all duration-500 text-left flex flex-col justify-between min-h-[320px]">
                        
                        <div>
                            {/* Giá trị giảm giá - Điểm nhấn chính */}
                            <p className="text-4xl font-serif font-black text-zinc-900 mb-6">
                                -{promo.discountValue}{promo.discountType === 'percentage' ? '%' : ' ₫'}
                            </p>
                            
                            <h3 className="text-sm font-black text-zinc-900 uppercase tracking-widest mb-3">{promo.name}</h3>
                            <p className="text-xs text-zinc-500 font-light leading-relaxed mb-6">
                                {promo.description || "Access exclusive member rates for your upcoming stay manifest."}
                            </p>
                        </div>

                        <div className="pt-8 border-t border-zinc-100 space-y-6">
                            {/* Thời hạn mã */}
                            <div className="flex justify-between items-center">
                                <span className="text-[8px] font-black text-zinc-300 uppercase tracking-widest italic">Valid until: {new Date(promo.endDate).toLocaleDateString('en-GB')}</span>
                            </div>

                            {/* Mã Code thiết kế kiểu Ticket */}
                            <button 
                                onClick={() => {
                                    navigator.clipboard.writeText(promo.code);
                                    // Bạn có thể dùng toast thay cho alert để chuyên nghiệp hơn
                                }}
                                className="w-full py-4 bg-zinc-900 text-white font-mono font-black text-xs uppercase tracking-[0.3em] hover:bg-amber-600 transition-all shadow-lg flex items-center justify-center gap-3 active:scale-95"
                            >
                                {promo.code}
                                <span className="text-[8px] opacity-40 font-sans tracking-normal font-normal">| CLICK TO COPY</span>
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </section>
)}

            {/* ROOM LISTING */}
            <section id="rooms" className="py-24 px-6 max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <span className="text-amber-600 font-bold uppercase text-xs">
                        {displayMode === 'types' ? 'Our Collections' : 'Search Results'}
                    </span>
                    <h2 className="text-3xl md:text-4xl font-serif mt-3 text-zinc-900 tracking-tight">
                        {displayMode === 'types' ? 'Accommodation Categories' : 'Available Rooms for Your Stay'}
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {displayMode === 'types' ? (
                        // HIỂN THỊ LOẠI PHÒNG (BAN ĐẦU)
                        dataList.map((type) => (
                            <RoomTypeCard 
                                key={type.id} 
                                type={type} 
                                formatPrice={formatPrice} 
                                getRoomImage={getRoomImage}
                                onDetail={() => handleViewDetails(type.id)}
                            />
                        ))
                    ) : (
                        // HIỂN THỊ PHÒNG TRỐNG (SAU KHI SEARCH)
                        Object.entries(groupedRooms).map(([typeId, rooms]) => {
                            const type = rooms[0].roomType || {};
                            return (
                                <div key={typeId} className="group bg-white rounded-sm overflow-hidden border border-stone-200 shadow-sm hover:shadow-xl transition-all flex flex-col relative text-left">
                                    <div className="absolute top-4 right-4 z-10 bg-red-600 text-white px-3 py-1 text-[9px] font-bold uppercase rounded-sm shadow-lg animate-pulse">
                                        Only {rooms.length} Left
                                    </div>
                                    <div className="relative h-64 overflow-hidden">
                                        <img src={getRoomImage(type)} alt={type.name} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700" />
                                        <div className="absolute bottom-0 left-0 bg-white/95 px-4 py-3 shadow-tr">
                                            <span className="text-zinc-900 font-serif font-bold">{formatPrice(type.basePrice)} / night</span>
                                        </div>
                                    </div>
                                    <div className="p-8 flex flex-col flex-1">
                                        <h3 className="text-xl font-bold text-zinc-900 mb-2 font-serif uppercase tracking-tight">{type.name}</h3>
                                        <p className="text-zinc-500 text-sm mb-6 line-clamp-2 font-light leading-relaxed">{type.description}</p>
                                        <div className="flex gap-4 mb-8 text-zinc-500 text-[10px] font-bold uppercase tracking-wider border-y py-4">
                                            <span className="flex items-center"><User className="w-3.5 h-3.5 mr-1.5 text-amber-600" /> {type.capacity || '2'} Pax</span>
                                            <span className="flex items-center"><Maximize className="w-3.5 h-3.5 mr-1.5 text-amber-600" /> {type.sizeSqm || '35'} m²</span>
                                            <span className="flex items-center"><Wifi className="w-3.5 h-3.5 mr-1.5 text-amber-600" /> Free WiFi</span>
                                        </div>
                                        <div className="mb-8">
                                            <p className="text-[10px] font-bold uppercase text-zinc-400 mb-4 tracking-[0.2em]">Select an available unit:</p>
                                            <div className="grid grid-cols-4 gap-2">
                                                {rooms.map((r: any) => (
                                                    <button key={r.id} onClick={() => handleBookNow(r)} className="py-2.5 bg-stone-50 border border-stone-200 text-zinc-900 text-xs font-bold hover:bg-zinc-900 hover:text-white hover:border-zinc-900 transition-all rounded-sm shadow-sm active:scale-95">{r.roomNumber}</button>
                                                ))}
                                            </div>
                                        </div>
                                        <button onClick={() => handleViewDetails(type.id)} className="w-full py-4 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-amber-600 transition-all rounded-sm shadow-xl mt-auto">View Full Specifications</button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </section>

            {/* SERVICES */}
            <section id="services" className="bg-zinc-50 py-24 px-6 border-y border-stone-200">
                <div className="max-w-7xl mx-auto"><div className="text-center mb-16"><span className="text-amber-600 font-bold uppercase text-xs">Amenities</span><h2 className="text-3xl font-serif mt-3 text-zinc-900 uppercase">Convenience at Hand</h2></div><div className="grid grid-cols-2 md:grid-cols-4 gap-8">{[{ icon: Wifi, title: "Free Wifi" }, { icon: Utensils, title: "Breakfast" }, { icon: Coffee, title: "Coffee Bar" }, { icon: Car, title: "Shuttle" }].map((item, i) => (<div key={i} className="bg-white p-8 border border-stone-100 text-center hover:shadow-md transition-all"><div className="w-12 h-12 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-6"><item.icon className="w-6 h-6 text-zinc-700" /></div><h3 className="text-sm font-bold uppercase tracking-wide">{item.title}</h3></div>))}</div></div>
            </section>

            <footer className="bg-zinc-900 text-white pt-16 pb-8 border-t border-zinc-800 text-left">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                    <div className="col-span-1">
                        <BrandLogo variant="light" size="md" />
                        <p className="mt-6 text-zinc-400 text-sm leading-relaxed">Ruby Hotel offers quality accommodation at affordable prices. Experience the warmth of our hospitality.</p>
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
                            <li className="flex items-center"><Mail className="w-4 h-4 mr-3 text-amber-600" /><span>reservations@ruby.com</span></li>
                        </ul>
                    </div>
                </div>
                <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-white/10 text-center">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-widest">© 2025 Ruby
                    Hotel. All rights reserved.</span>
                </div>
            </footer>
        </div>
    );
};

// --- FIX: ĐỊNH NGHĨA COMPONENT RoomTypeCard ĐỂ HẾT LỖI DEFINED ---
const RoomTypeCard = ({ type, formatPrice, getRoomImage, onDetail }: any) => (
    <div className="group bg-white rounded-sm overflow-hidden border border-stone-200 shadow-sm hover:shadow-xl transition-all flex flex-col text-left">
        <div className="relative h-64 overflow-hidden cursor-pointer" onClick={onDetail}>
            <img src={getRoomImage(type)} alt={type.name} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700" />
            <div className="absolute bottom-0 left-0 bg-white/95 px-4 py-3 shadow-tr">
                <span className="text-zinc-900 font-serif font-bold">{formatPrice(type.basePrice)} / night</span>
            </div>
        </div>
        <div className="p-8 flex flex-col flex-1">
            <h3 className="text-xl font-bold text-zinc-900 mb-2 font-serif uppercase tracking-tight">{type.name}</h3>
            <p className="text-zinc-500 text-sm mb-6 line-clamp-2 font-light leading-relaxed">{type.description}</p>
            <div className="flex gap-4 mb-8 text-zinc-500 text-[10px] font-bold uppercase tracking-wider border-t pt-6 mt-auto">
                <span className="flex items-center"><User className="w-3.5 h-3.5 mr-1.5 text-amber-600" /> {type.capacity} Pax</span>
                <span className="flex items-center"><Maximize className="w-3.5 h-3.5 mr-1.5 text-amber-600" /> {type.sizeSqm || '---'} m²</span>
                <span className="flex items-center"><Wifi className="w-3.5 h-3.5 mr-1.5 text-amber-600" /> WiFi</span>
            </div>
            <button onClick={onDetail} className="w-full py-4 border border-stone-200 text-zinc-500 text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-zinc-900 hover:text-white hover:border-zinc-900 transition-all rounded-sm">Explore Details</button>
        </div>
    </div>
);

export default HomePage;
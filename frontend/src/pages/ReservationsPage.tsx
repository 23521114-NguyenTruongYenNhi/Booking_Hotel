import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
    Plus, ArrowLeft, Search, CheckCircle, XCircle, Trash2,
    LogIn, LogOut, DollarSign, Calendar, Coffee, Car, Sparkles,
    ChevronRight, Calculator, Receipt, Banknote, CreditCard, Clock,
    Globe, Store, User, Mail, Phone, Hash, MessageSquare, Users,
    Eye, Info, Home, Shield, FileText, Wind, Wifi, Tv, Bath, 
    LayoutDashboard, BedDouble, Bell, AlertTriangle, RefreshCcw,
    Fingerprint, Crown, Check, ClipboardCheck, Landmark, ShieldCheck, 
    ArrowRight, MessageCircle, Sparkle, ClipboardList, CheckCircle2, Tag
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { api } from '../api';
import { useAuthStore } from '../store/authStore';
import PromotionSection from '../components/PromotionSection';

const ReservationsPage: React.FC = () => {
    const navigate = useNavigate();
    const { logout, user } = useAuthStore();
    const [walkInErrors, setWalkInErrors] = useState<Record<string, string>>({});

    // ==========================================
    // 1. FORMATTERS (HÀM ĐỊNH DẠNG)
    // ==========================================
    const formatVND = (amount: number | string) => {
        const val = Number(amount) || 0;
        return val.toLocaleString('vi-VN') + ' ₫';
    };

    const formatDate = (dateStr: string) => {
        if (!dateStr) return '---';
        return new Date(dateStr).toLocaleDateString('en-GB', {
            weekday: 'short', day: '2-digit', month: 'short', year: 'numeric'
        });
    };

    // Hàm để hiện dấu chấm khi đang gõ (ví dụ: 1000 -> 1.000)
    const formatInputNumber = (val: string) => {
        if (!val) return "";
        const number = val.replace(/\D/g, ""); // Xóa hết ký tự không phải số
        return number.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    };

    // Hàm để chuyển ngược lại thành số để tính toán (ví dụ: 1.000 -> 1000)
    const parseInputNumber = (val: string) => {
        return Number(val.replace(/\./g, ""));
    };

    // --- LOGIC TÍNH SỐ ĐÊM ---
    const calculateNights = (start: string, end: string) => {
        if (!start || !end) return 0;
        const s = new Date(start);
        const e = new Date(end);
        const diffInMs = e.getTime() - s.getTime();
        const diffInDays = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));
        return diffInDays > 0 ? diffInDays : 1; 
    };

    // ==========================================
    // 2. STATE MANAGEMENT (TRẠNG THÁI)
    // ==========================================
    const [reservations, setReservations] = useState<any[]>([]);
    const [availableRooms, setAvailableRooms] = useState<any[]>([]);
    const [dbServices, setDbServices] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');


    const [isModalOpen, setIsModalOpen] = useState(false);
    const [walkInForm, setWalkInForm] = useState({
        fullName: '', phone: '', email: '', citizenId: '', roomId: '',
        checkInDate: new Date().toISOString().split('T')[0],
        checkOutDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        numGuests: 1, note: '', paymentMethod: 'cash', selectedServices: [] as string[]
    });
    // Thêm 4 dòng này bên dưới walkInForm
const [promoCode, setPromoCode] = useState('');
const [appliedPromo, setAppliedPromo] = useState<any>(null);
const [promoError, setPromoError] = useState('');
const [isCheckingPromo, setIsCheckingPromo] = useState(false);

    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [viewingBooking, setViewingBooking] = useState<any>(null);
    const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
    const [checkoutBooking, setCheckoutBooking] = useState<any>(null);
    const [extraFee, setExtraFee] = useState<number>(0);
    const [extraFeeNotes, setExtraFeeNotes] = useState('');
    const today = new Date().toISOString().split('T')[0];
    const [extraFeePaymentMethod, setExtraFeePaymentMethod] = useState<'cash' | 'transfer'>('cash');

    // ==========================================
    // 3. LOGIC XỬ LÝ DỮ LIỆU
    // ==========================================
    const loadData = async () => {
        setLoading(true);
        try {
            const [resData, servicesRes] = await Promise.all([
                api.getReservations(),
                api.getServices()
            ]);

            const bookings = Array.isArray(resData) ? resData : (resData?.bookings || resData?.data || []);
            setReservations(bookings);

            const rawServices = Array.isArray(servicesRes) ? servicesRes : (servicesRes?.data || servicesRes?.services || []);
            setDbServices(rawServices);
            
            console.log("Sync Complete. Services:", rawServices.length);
        } catch (e) { 
            console.error("Critical Sync Error:", e);
        } finally { 
            setLoading(false); 
        }
    };

    useEffect(() => { loadData(); }, []);

    // --- LOGIC: CẬP NHẬT TRẠNG THÁI (CONFIRM / CANCEL / CHECK-IN) ---
   // --- CẬP NHẬT: Gọi đúng hàm confirmPayment để kích hoạt EMAIL ---
    const handleUpdateStatus = async (id: string, newStatus: string) => {
        let message = `Confirm protocol transition to ${newStatus.toUpperCase()}?`;

        if (newStatus === 'confirmed') {
            message = "VERIFICATION: Have you verified the payment? Confirming will dispatch the official email to the guest.";
        }

        if (!window.confirm(message)) return;

        try {
            setLoading(true);

            // 1. LẤY ROOM ID: Tìm booking hiện tại trong danh sách để lấy ID phòng
            // Chúng ta lấy từ thuộc tính roomId (nếu bạn đã thêm vào Entity) hoặc từ object room.id
            const currentBooking = reservations.find(r => r.id === id);
            const targetRoomId = currentBooking?.roomId || currentBooking?.room?.id;

            if (newStatus === 'confirmed') {
                // Gọi hàm confirmPayment để vừa đổi status vừa gửi email cho khách
                await api.confirmPayment(id);
            } else {
                // Cập nhật trạng thái của đơn Booking
                await api.updateBooking(id, { status: newStatus });

                // 2. GIẢI PHÓNG PHÒNG: Nếu trạng thái mới là 'cancelled', gọi API cập nhật lại bảng Rooms
                if (newStatus === 'cancelled' && targetRoomId) {
                    console.log(`📡 Releasing Room ID: ${targetRoomId}`);
                    await api.updateRoomStatus(targetRoomId, 'available');
                }
            }

            if (newStatus === 'checked_in') await api.checkIn(id);

            // 3. ĐỒNG BỘ DỮ LIỆU: Tải lại danh sách từ Database
            await loadData();
            alert(`Registry updated. Room status has been synchronized in Database.`);
        } catch (e) {
            alert("Operational failure. Check connection or backend logs.");
        } finally {
            setLoading(false);
        }
    };
   const handleCheckAvailability = async () => {
    try {
        // 1. Gửi kèm cả numGuests để lọc phòng đủ chỗ
        const params = { 
            checkIn: walkInForm.checkInDate, 
            checkOut: walkInForm.checkOutDate,
            numGuests: walkInForm.numGuests 
        };

        console.log("📡 Executing Availability Protocol:", params);
        const data = await api.searchRooms(params); //

        // 2. Lọc lại một lần nữa ở Frontend (Safety Net)
        // Chỉ chấp nhận các phòng mà Backend trả về là 'available' và không bị trùng lịch
        const filteredRooms = (Array.isArray(data) ? data : []).filter((room: any) => 
            room.status === 'available'
        );

        setAvailableRooms(filteredRooms);

        // 3. Tự động xóa phòng đang chọn nếu nó không còn trong danh sách trống
        if (walkInForm.roomId && !filteredRooms.find(r => r.id === walkInForm.roomId)) {
            setWalkInForm(prev => ({ ...prev, roomId: '' }));
        }

    } catch (e) { 
        console.error("❌ Availability lookup failed. Protocol halted."); 
    }
};
const handleCheckPromo = async () => {
    if (!promoCode) return;
    setIsCheckingPromo(true);
    setPromoError('');
    try {
        const result = await api.validatePromotion(promoCode);
        if (result.valid) {
            setAppliedPromo(result);
        }
    } catch (err: any) {
        setPromoError(err.response?.data?.message || "Mã không hợp lệ.");
        setAppliedPromo(null);
    } finally {
        setIsCheckingPromo(false);
    }
};

    const calculateTotals = (() => {
    // 1. Tìm thông tin phòng đang chọn để lấy giá basePrice
    const room = availableRooms.find(r => r.id === walkInForm.roomId);
    
    // 2. Tính số đêm (Nights)
    const nights = calculateNights(walkInForm.checkInDate, walkInForm.checkOutDate);
    
    // 3. Tính tiền phòng gốc (Giá phòng x Số đêm)
    const rPrice = Number(room?.roomType?.basePrice || 0);
    const roomTotal = rPrice * nights;
    
    // 4. Tính tiền dịch vụ (Tổng giá các dịch vụ đã chọn)
    const sPrice = walkInForm.selectedServices.reduce((sum, id) => {
        const service = dbServices.find(s => s.id === id);
        return sum + (Number(service?.price) || 0);
    }, 0);

    // Tạm tính (Tiền phòng + Tiền dịch vụ)
    const subtotal = roomTotal + sPrice;

    // 5. LOGIC GIẢM GIÁ (PROMOTION)
    let discountAmount = 0;
    if (appliedPromo) {
        if (appliedPromo.discountType === 'percentage') {
            // Giảm theo % trên tổng bill tạm tính
            discountAmount = (subtotal * Number(appliedPromo.discountValue)) / 100;
        } else {
            // Giảm một số tiền mặt cố định
            discountAmount = Number(appliedPromo.discountValue);
        }
    }

    // 6. Tính toán sau khi giảm giá
    const afterDiscount = Math.max(0, subtotal - discountAmount); // Đảm bảo không bị giá âm
    
    // 7. Tính Thuế VAT (8%) và Phí dịch vụ (5%) trên số tiền ĐÃ GIẢM
    const vat = Math.round(afterDiscount * 0.08);
    const serviceCharge = Math.round(afterDiscount * 0.05);
    
    // 8. Tổng thanh toán cuối cùng
    const grandTotal = afterDiscount + vat + serviceCharge;

    return { 
        nights, 
        roomTotal, 
        sPrice, 
        subtotal, 
        discountAmount, // Trả về để hiển thị dòng "- Giảm giá" trên UI
        vat, 
        serviceCharge, 
        grandTotal 
    };
    })();
    const validateWalkIn = () => {
        const errs: Record<string, string> = {};
        const nameRegex = /^[a-zA-ZÀ-ỹ\s]{2,50}$/;
        const phoneRegex = /^(01|03|05|07|08|09|02)\d{8}$/;
        const idRegex = /^(\d{9}|\d{12})$/;

        if (!walkInForm.fullName.trim()) errs.fullName = "Required";
        else if (!nameRegex.test(walkInForm.fullName)) errs.fullName = "Invalid format";

        if (!phoneRegex.test(walkInForm.phone)) errs.phone = "10 digits required";
        if (!idRegex.test(walkInForm.citizenId)) errs.citizenId = "9 or 12 digits required";
        if (!walkInForm.roomId) errs.roomId = "Must select a room";

        const start = new Date(walkInForm.checkInDate);
        const end = new Date(walkInForm.checkOutDate);
        if (end <= start) errs.dates = "Check-out must be after Check-in";

        setWalkInErrors(errs);
        return Object.keys(errs).length === 0;
    };

    // --- CẬP NHẬT: Gửi đúng cấu trúc dữ liệu cho Walk-in ---
const handleCreateWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateWalkIn()) {
        console.log("Validation failed. Aborting submission.");
        return;
    }
    try {
        setLoading(true);
        
        const payload = {
            customerData: {
                fullName: walkInForm.fullName,
                phone: walkInForm.phone,
                email: walkInForm.email,
                citizenId: walkInForm.citizenId
            },
            bookingData: {
                roomId: walkInForm.roomId,
                checkInDate: walkInForm.checkInDate,
                checkOutDate: walkInForm.checkOutDate,
                numGuests: walkInForm.numGuests,
                totalPrice: calculateTotals.grandTotal, // Tổng tiền sau thuế
                paymentMethod: walkInForm.paymentMethod,
                specialRequests: walkInForm.note,
                selectedServices: walkInForm.selectedServices,
                
                promoCode: promoCode, // Biến đang lưu mã code
                discountAmount: calculateTotals.discountAmount, // Số tiền được giảm
                discountValue: appliedPromo?.discountValue, // Giá trị giảm (10 hoặc 500k)
                discountType: appliedPromo?.discountType // 'percentage' hoặc 'fixed'
            }
        };

        await api.createWalkIn(payload);
        
        setIsModalOpen(false);
        loadData();
        alert("Walk-in committed and confirmation email sent.");
    } catch (error) { 
        alert("Registry failed. Please verify guest email and room availability."); 
    } finally { 
        setLoading(false); 
    }
};

    const handleFinalCheckOut = async () => {
        if (!checkoutBooking) return;
        try {
            setLoading(true);
            await api.updateBooking(checkoutBooking.id, {
                extraFee: Number(extraFee),
                extraFeeNotes: extraFeeNotes,
                extraFeePaymentMethod: extraFeePaymentMethod,
                status: 'checked_out'
            });
            await api.checkOut(checkoutBooking.id);
            setIsCheckoutModalOpen(false);
            setExtraFee(0);
            setExtraFeeNotes('');
            loadData(); 
            alert("Settlement protocol completed. Room flagged for cleaning.");
        } catch (e) {
            console.error("Checkout Error:", e);
            alert("Checkout procedure failed.");
        } finally {
            setLoading(false);
        }
    };

    const openDetailsModal = (booking: any) => {
        console.log("Analyzing Registry Detail:", booking);
        setViewingBooking(booking);
        setIsDetailsModalOpen(true);
    };

    const filtered = reservations.filter(r => {
        const guestName = (r.fullName || r.customer?.fullName || "").toLowerCase();
        const code = (r.bookingCode || "").toLowerCase();
        const search = searchTerm.toLowerCase();
        return (code.includes(search) || guestName.includes(search)) && (filterStatus === 'all' || r.status === filterStatus);
    });

    return (
        <div className="h-screen bg-[#F8F9FA] flex font-sans text-zinc-900 overflow-hidden">
              {/* SIDEBAR TỔNG THỂ: Áp dụng cho mọi trang bên phía Staff */}
{/* SIDEBAR TỔNG THỂ: Giữ nguyên style của bạn, thêm nút điều hướng và ẩn Maintenance */}
<aside className="w-72 bg-zinc-950 text-white flex flex-col h-screen sticky top-0 z-50 shadow-2xl flex-shrink-0 border-r border-white/5">
    <div className="p-8 border-b border-white/5 flex justify-center bg-black/20">
        <BrandLogo variant="light" size="sm" />
    </div>

    {/* Thêm class 'no-scrollbar' ở đây */}
    <nav className="flex-grow px-4 py-8 space-y-1.5 mt-2 text-left overflow-y-auto no-scrollbar">
        
        {/* NÚT QUAY LẠI - ĐÃ THU NHỎ (py-2 thay vì py-4) */}
        {user?.role === 'manager' && (
            <div className="mb-6 px-2">
                <button 
                    onClick={() => navigate('/manager')}
                    className="w-full flex items-center px-3 py-2 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-sm group hover:bg-amber-500 hover:text-zinc-950 transition-all duration-300"
                >
                    <div className="flex-shrink-0 mr-3">
                        <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                    </div>
                    <span className="text-[8px] font-black uppercase tracking-[0.1em]">
                        Back to Manager Dashboard
                    </span>
                </button>
                <div className="h-px bg-white/5 mt-6 w-full"></div>
            </div>
        )}
        <p className="px-6 text-[9px] font-bold uppercase tracking-[0.4em] text-zinc-600 mb-6 italic">Operations Center</p>
        
        {/* Các NavItem giữ nguyên 100% */}
        <NavItem icon={LayoutDashboard} label="Dashboard" active={window.location.pathname === '/staff'} onClick={() => navigate('/staff')} />
        <NavItem icon={Calendar} label="Reservation Management" active={window.location.pathname === '/staff/reservations'} onClick={() => navigate('/staff/reservations')} />
        <NavItem icon={BedDouble} label="Room Management" active={window.location.pathname === '/staff/rooms'} onClick={() => navigate('/staff/rooms')} />
        <NavItem icon={Bell} label="Service Console" active={window.location.pathname === '/staff/services'} onClick={() => navigate('/staff/services')} />

        {/* ẨN MAINTENANCE REPORT NẾU LÀ MANAGER */}
        {user?.role !== 'manager' && (
            <NavItem 
                icon={AlertTriangle} 
                label="Maintenance Report" 
                active={window.location.pathname === '/staff/maintenance'} 
                onClick={() => navigate('/staff/maintenance')} 
                color="text-rose-400" 
            />
        )}
    </nav>

    {/* User Info & Sign Out Section */}
    <div className="p-6 bg-black/40 border-t border-white/5 space-y-4">
        <div className="flex items-center gap-3 px-2 text-left">
            <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center border border-amber-500/30 flex-shrink-0">
                <User className="w-4 h-4 text-amber-500" />
            </div>
            <div className="overflow-hidden">
                <p className="text-[10px] font-bold text-white uppercase tracking-wider truncate">
                    {user?.fullName || 'User'}
                </p>
                <p className="text-[8px] text-zinc-500 uppercase tracking-[0.2em]">
                    {user?.role === 'manager' ? 'General Manager' : 'Front Desk Agent'}
                </p>
            </div>
        </div>
        <button onClick={logout} className="w-full py-3 text-[10px] font-bold uppercase bg-rose-600/10 text-rose-500 hover:bg-rose-600 hover:text-white transition-all rounded-sm border border-rose-600/20 shadow-lg active:scale-95">
            Sign Out
        </button>
    </div>
</aside>

            {/* MAIN CONTENT AREA */}
            <main className="flex-grow h-screen overflow-y-auto p-12 xl:p-16 text-left">
                {/* --- 1. ELITE COMPACT COMMAND HEADER (CÂN ĐỐI & SẮC SẢO) --- */}
    <header className="mb-8 space-y-6">
     {/* Row 1: Title & System Status */}
<div className="flex justify-between items-end border-b border-zinc-200 pb-4">
    <div className="flex items-center gap-6">
        
        {/* NÚT QUAY LẠI: Chỉ xuất hiện khi người dùng là 'manager' */}
       
        <div className="text-left">
            <h1 className="text-3xl font-serif text-zinc-900 italic tracking-tight leading-none">Reservation Management</h1>
            <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-zinc-400 mt-2">Registry Control Protocol</p>
        </div>
    </div>

    <div className="flex flex-col text-right">
        <div className="flex items-center justify-end gap-2">
            <span className="flex h-1.5 w-1.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
            </span>
            <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest leading-none">System Live</p>
        </div>
    </div>
</div>
        {/* Row 2: Controls & Actions (THE BALANCED BAR) */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            {/* Left Side: Segmented Filter Tabs */}
            <div className="flex bg-white border border-zinc-200 p-0.5 shadow-sm overflow-x-auto no-scrollbar">
                {['all', 'pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'].map(tab => (
                    <button 
                        key={tab} 
                        onClick={() => setFilterStatus(tab)} 
                        className={`px-4 py-2 text-[9px] font-black uppercase tracking-[0.1em] transition-all min-w-[95px] text-center whitespace-nowrap ${
                            filterStatus === tab 
                            ? 'bg-zinc-900 text-white shadow-md' 
                            : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50'
                        }`}
                    >
                        {tab.replace('_', ' ')}
                    </button>
                ))}
            </div>

            {/* Right Side: Search & Primary Action */}
            <div className="flex items-center gap-2 w-full md:w-auto">
                <div className="relative group flex-1 md:flex-none">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-300 group-focus-within:text-zinc-900 transition-colors" />
                    <input 
                        placeholder="Search folio..." 
                        className="pl-10 pr-4 py-2 bg-white border border-zinc-200 text-[11px] font-bold outline-none w-full md:w-64 transition-all focus:border-zinc-900 placeholder:text-zinc-300 uppercase tracking-widest" 
                        value={searchTerm} 
                        onChange={(e) => setSearchTerm(e.target.value)} 
                    />
                </div>
                
                <button 
                    onClick={() => { setIsModalOpen(true); handleCheckAvailability(); }} 
                    className="px-6 py-2 bg-amber-600 text-white text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 shadow-md hover:bg-zinc-900 transition-all active:scale-95 whitespace-nowrap"
                >
                    <Plus className="w-4 h-4" /> 
                    New Walk-in
                </button>
            </div>
        </div>
    </header>

                <div className="bg-white border shadow-xl rounded-sm overflow-hidden mb-20">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-zinc-50 border-b text-[9px] font-black uppercase tracking-widest text-zinc-400">
                            <tr>
                                <th className="p-6 pl-8">Registry Index</th>
                                <th className="p-6">Guest Identity</th>
                                <th className="p-6">Stay Schedule</th>
                                <th className="p-6 text-center">Status Protocol</th>
                                <th className="p-6 text-right pr-8">Operations</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 text-sm font-medium">
                            {filtered.map(bk => (
                                <tr key={bk.id} className="hover:bg-zinc-50/50 transition-colors uppercase tracking-tight group">
                                    <td className="p-6 pl-8">
                                        <div className="font-mono font-bold text-amber-700">#{bk.bookingCode}</div>
                                        <div className="text-[8px] mt-1 inline-flex items-center gap-1 font-black text-zinc-400 italic uppercase">via {bk.source} protocol</div>
                                    </td>
                                    <td className="p-6">
                                        <div className="font-black text-zinc-900 leading-none">{bk.fullName || bk.customer?.fullName}</div>
                                        <div className="text-[10px] text-zinc-400 mt-1">{bk.phone || bk.customer?.phone}</div>
                                    </td>
                                    <td className="p-6">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="bg-zinc-900 text-white px-2 py-0.5 rounded-sm text-[10px] font-bold tracking-tighter shadow-sm">UNIT.{bk.room?.roomNumber || 'TBA'}</span>
                                            <span className="font-black text-emerald-700 tracking-tight">{formatVND(bk.totalPrice)}</span>
                                        </div>
                                        <p className="text-[9px] text-zinc-400 font-bold">{formatDate(bk.checkInDate)} → {formatDate(bk.checkOutDate)}</p>
                                    </td>
                                    <td className="p-6 text-center">
                                        <span className={`px-4 py-1.5 text-[9px] font-black uppercase rounded-sm border ${
                                            bk.status === 'checked_in' ? 'bg-indigo-50 border-indigo-100 text-indigo-700' : 
                                            bk.status === 'confirmed' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 
                                            bk.status === 'pending' ? 'bg-amber-50 border-amber-100 text-amber-600 animate-pulse' :
                                            bk.status === 'cancelled' ? 'bg-rose-50 border-rose-100 text-rose-500' :
                                            'bg-zinc-50 border-zinc-200 text-zinc-400'
                                        }`}>
                                            {bk.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="p-6 text-right pr-8">
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => openDetailsModal(bk)} title="View Folio" className="p-2 border border-zinc-200 text-zinc-400 hover:text-zinc-900 rounded-sm shadow-sm transition-all"><Eye className="w-4 h-4" /></button>
                                            
                                            {/* ONLINE BOOKING PROTOCOL: CONFIRM */}
                                            {bk.status === 'pending' && (
                                                <button onClick={() => handleUpdateStatus(bk.id, 'confirmed')} className="px-5 py-2 bg-emerald-600 text-white text-[9px] font-black uppercase rounded-sm shadow-md hover:bg-emerald-700 transition-all">Confirm Payment</button>
                                            )}

                                            {/* CONFIRMED PROTOCOL: CHECK-IN */}
                                            {bk.status === 'confirmed' && (
                                                <button onClick={() => handleUpdateStatus(bk.id, 'checked_in')} className="px-5 py-2 bg-indigo-600 text-white text-[9px] font-black uppercase rounded-sm shadow-md hover:bg-indigo-700 transition-all">Check-in</button>
                                            )}

                                            {/* LIVE STAY PROTOCOL: CHECK-OUT */}
                                            {bk.status === 'checked_in' && (
                                                <button onClick={() => { setCheckoutBooking(bk); setIsCheckoutModalOpen(true); }} className="px-5 py-2 bg-rose-600 text-white text-[9px] font-black uppercase rounded-sm shadow-md hover:bg-rose-700 transition-all">Check-out</button>
                                            )}

                                            {/* VOID/CANCEL PROTOCOL: AVAILABLE FOR PENDING & CONFIRMED */}
                                            {(bk.status === 'pending' || bk.status === 'confirmed') && (
                                                <button onClick={() => handleUpdateStatus(bk.id, 'cancelled')} title="Void Registry" className="p-2 bg-white border border-rose-200 text-rose-500 hover:bg-rose-600 hover:text-white rounded-sm shadow-sm transition-all"><Trash2 className="w-4 h-4" /></button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

     {/* --- WALK-IN MODAL (GIỐNG HỆT BOOKING PAGE) --- */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/90 backdrop-blur-md p-4 animate-in fade-in">
                    <div className="bg-[#FDFDFD] w-full max-w-6xl shadow-2xl rounded-[2.5rem] overflow-hidden flex flex-col max-h-[95vh] border border-stone-200">
                        <div className="p-6 border-b bg-white flex justify-between items-center px-10">
                            <div className="flex items-center gap-4">
                                <div className="p-2 bg-zinc-50 rounded-xl shadow-inner"><Store className="w-6 h-6 text-amber-600" /></div>
                                <div>
                                    <h2 className="text-2xl font-serif font-black text-zinc-900 uppercase tracking-tight text-left leading-none mb-1">Front Desk Walk-in</h2>
                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest text-left">Manual Reservation Protocol</p>
                                </div>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="hover:rotate-90 transition-transform"><XCircle className="w-8 h-8 text-zinc-200 hover:text-rose-500" /></button>
                        </div>

                        <form onSubmit={handleCreateWalkIn} className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 p-10 gap-10">
                            <div className="lg:col-span-7 space-y-8">
                                <Section title="Guest Identity" icon={Fingerprint}>
                                    <div className="grid grid-cols-2 gap-6">
                                            <ModalInputField label="Full Legal Name" value={walkInForm.fullName} onChange={e => setWalkInForm({ ...walkInForm, fullName: e.target.value })} placeholder="Registry Name" error={walkInErrors.fullName} />
                                            <ModalInputField label="Official Email" value={walkInForm.email} onChange={e => setWalkInForm({ ...walkInForm, email: e.target.value })} placeholder="email@address.com" error={walkInErrors.email} />
                                            <ModalInputField label="Contact Phone" value={walkInForm.phone} onChange={e => setWalkInForm({ ...walkInForm, phone: e.target.value })} placeholder="+84 ..." error={walkInErrors.phone} />
                                            <ModalInputField label="ID / Passport #" value={walkInForm.citizenId} onChange={e => setWalkInForm({ ...walkInForm, citizenId: e.target.value })} placeholder="ID Number" error={walkInErrors.citizenId} />
                                    </div>
                                </Section>

                                <Section title="Stay Schedule" icon={Calendar}>
                                    <div className="grid grid-cols-3 gap-4 items-end text-left">
                                        <ModalDateInput label="Arrival" value={walkInForm.checkInDate} min={today} onChange={e => { setWalkInForm({ ...walkInForm, checkInDate: e.target.value }); handleCheckAvailability(); }} />
                                        <ModalDateInput label="Departure" value={walkInForm.checkOutDate} min={walkInForm.checkInDate || today} onChange={e => { setWalkInForm({ ...walkInForm, checkOutDate: e.target.value }); handleCheckAvailability(); }} />
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black uppercase text-zinc-400 tracking-widest ml-1">Pax Count</label>
                                            <select className="w-full p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-black outline-none h-[46px] cursor-pointer" value={walkInForm.numGuests} onChange={e => setWalkInForm({ ...walkInForm, numGuests: Number(e.target.value) })}>
                                                {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} Pax</option>)}
                                            </select>
                                        </div>
                                        </div>
                                        {walkInErrors.dates && <p className="text-[10px] text-rose-500 font-bold mt-2 ml-1 italic uppercase tracking-tighter">{walkInErrors.dates}</p>}
                                    <div className="mt-6 text-left">
                                        <label className="text-[9px] font-black uppercase text-zinc-400 tracking-widest ml-1 mb-2 block">Room Allocation</label>
                                        <select required className="w-full p-4 border border-zinc-200 rounded-2xl text-xs font-black bg-white outline-none focus:border-zinc-900 transition-all shadow-sm" value={walkInForm.roomId} onChange={e => setWalkInForm({ ...walkInForm, roomId: e.target.value })}>
                                            <option value="">-- SELECT AVAILABLE UNIT --</option>
                                            {availableRooms.map(r => (
                                                <option key={r.id} value={r.id}>ROOM {r.roomNumber} — {r.roomType?.name?.toUpperCase()} ({formatVND(r.roomType?.basePrice)}/NIGHT)</option>
                                            ))}
                                            </select>
                                            {walkInErrors.roomId && <p className="text-[10px] text-rose-500 font-bold mt-2 ml-1 italic uppercase tracking-tighter">{walkInErrors.roomId}</p>}
                                    </div>
                                </Section>
                                <Section title="Strategic Discount" icon={Sparkles}>
    <PromotionSection 
        onApply={(promo: any) => { setAppliedPromo(promo); setPromoCode(promo.code); }} 
        onRemove={() => { setAppliedPromo(null); setPromoCode(''); }} 
    />
</Section>

                                <Section title="Premium Upgrades" icon={Crown}>
                                    <div className="space-y-2 text-left">
                                        {dbServices.map(s => {
                                            const isSelected = walkInForm.selectedServices.includes(s.id);
                                            return (
                                                <div key={s.id} onClick={() => setWalkInForm(p => ({ ...p, selectedServices: isSelected ? p.selectedServices.filter(i => i !== s.id) : [...p.selectedServices, s.id] }))} 
                                                     className={`flex items-center justify-between p-4 border rounded-2xl cursor-pointer transition-all ${isSelected ? 'border-amber-500 bg-amber-50/20' : 'bg-white hover:border-zinc-200'}`}>
                                                    <div className="flex items-center gap-4">
                                                        <div className={`w-5 h-5 border-2 rounded flex items-center justify-center ${isSelected ? 'bg-zinc-900 border-zinc-900' : 'border-zinc-200'}`}>
                                                            {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                                                        </div>
                                                        <div><p className="text-xs font-black text-zinc-900 uppercase tracking-tight">{s.name}</p><p className="text-[9px] text-zinc-400 uppercase">{s.description}</p></div>
                                                    </div>
                                                    <span className="text-xs font-black text-amber-700">+{formatVND(s.price)}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </Section>

                                <Section title="Special Notes" icon={FileText}>
                                    <textarea className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl outline-none text-xs h-24 resize-none focus:border-zinc-900 transition-all shadow-inner" placeholder="Guest requests..." value={walkInForm.note} onChange={e => setWalkInForm({ ...walkInForm, note: e.target.value })} />
                                </Section>
                            </div>

                      {/* RIGHT SIDE: THE ULTIMATE REGISTRY MANIFEST */}
    <div className="lg:col-span-5 flex flex-col justify-between h-full min-h-[600px]">
        <div className="bg-white rounded-[2.5rem] border border-stone-200 shadow-[0_20px_50px_rgba(0,0,0,0.08)] overflow-hidden flex flex-col flex-1">
            {/* Header: Suite Info */}
            <div className="bg-zinc-900 text-white p-8 relative overflow-hidden">
                <div className="absolute right-0 top-0 p-4 opacity-10"><Crown className="w-20 h-20" /></div>
                <p className="text-[9px] font-black uppercase tracking-[0.4em] text-amber-500 mb-2 relative z-10">Stay Registry Folio</p>
                <h3 className="text-2xl font-serif leading-tight relative z-10">
                    {availableRooms.find(r => r.id === walkInForm.roomId)?.roomType?.name || "Suite Not Assigned"}
                </h3>
                <div className="flex justify-between items-center mt-6 text-[10px] font-black text-zinc-400 uppercase tracking-widest border-t border-zinc-800 pt-5 relative z-10">
                    <span className="flex items-center gap-2">
                        <Home className="w-4 h-4 text-amber-500" /> 
                        Unit: {availableRooms.find(r => r.id === walkInForm.roomId)?.roomNumber || 'TBA'}
                    </span>
                    <span className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-500" /> 
                        {calculateTotals.nights} Night(s)
                    </span>
                </div>
            </div>

            {/* Content Body: Detailed Manifests */}
            <div className="p-8 space-y-8 flex-1 overflow-y-auto custom-scrollbar">
                {/* Manifest 1: Guest Profile */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 border-b border-zinc-100 pb-2">
                        <User className="w-4 h-4 text-amber-600" />
                        <p className="text-[10px] font-black text-zinc-900 uppercase tracking-widest">Guest Identification</p>
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-4 bg-zinc-50/50 p-5 rounded-2xl border border-zinc-100 shadow-inner">
                        <SidebarManifestItem label="Primary Registry" value={walkInForm.fullName} />
                        <SidebarManifestItem label="ID / Passport" value={walkInForm.citizenId} />
                        <SidebarManifestItem label="Mobile Phone" value={walkInForm.phone} />
                        <SidebarManifestItem label="Email Address" value={walkInForm.email} />
                    </div>
                </div>

                {/* Manifest 2: Stay Period & Pax */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 border-b border-zinc-100 pb-2">
                        <Calendar className="w-4 h-4 text-amber-600" />
                        <p className="text-[10px] font-black text-zinc-900 uppercase tracking-widest">Schedule Manifest</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white border border-stone-100 p-4 rounded-xl shadow-sm">
                            <p className="text-[7px] font-black text-zinc-400 uppercase">Check-in Date</p>
                            <p className="text-[11px] font-bold text-zinc-800">{formatDate(walkInForm.checkInDate)}</p>
                        </div>
                        <div className="bg-white border border-stone-100 p-4 rounded-xl shadow-sm">
                            <p className="text-[7px] font-black text-zinc-400 uppercase">Check-out Date</p>
                            <p className="text-[11px] font-bold text-zinc-800">{formatDate(walkInForm.checkOutDate)}</p>
                        </div>
                        <div className="col-span-2 bg-zinc-900 text-white p-3 rounded-xl flex justify-between items-center px-6">
                            <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Total Occupancy</span>
                            <span className="text-xs font-bold">{walkInForm.numGuests} Person(s)</span>
                        </div>
                    </div>
                </div>

  {/* Manifest 3: Settlement Ledger (Bảng kê chi tiết tài chính) */}
<div className="space-y-4 text-left">
    <div className="flex items-center gap-2 border-b border-zinc-100 pb-2">
        <Receipt className="w-4 h-4 text-amber-600" />
        <p className="text-[10px] font-black text-zinc-900 uppercase tracking-widest">Settlement Ledger</p>
    </div>

    <div className="space-y-4 px-1">
        {/* BƯỚC 1: LIỆT KÊ CÁC KHOẢN THU GỐC (GROSS ITEMS) */}
        <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium text-zinc-500 italic">
                <span>Accommodation Rate ({calculateTotals.nights} nights)</span>
                <span className="text-zinc-900 font-bold">{formatVND(calculateTotals.roomTotal)}</span>
            </div>
        
            {walkInForm.selectedServices.map(id => {
                const s = dbServices.find(item => item.id === id);
                return s ? (
                    <div key={id} className="flex justify-between text-[11px] text-zinc-500 font-medium pl-3 border-l border-zinc-200">
                        <span>+ {s.name}</span>
                        <span>{formatVND(s.price)}</span>
                    </div>
                ) : null;
            })}
        </div>

        {/* BƯỚC 2: TỔNG TẠM TÍNH (SUB-TOTAL GROSS) */}
        <div className="pt-2 border-t border-zinc-100 flex justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">
            <span>Sub-Total (Gross)</span>
            <span>{formatVND(calculateTotals.subtotal)}</span>
        </div>

        {/* BƯỚC 3: CHIẾT KHẤU (DISCOUNT APPLIED) */}
        {calculateTotals.discountAmount > 0 && (
            <div className="space-y-2">
                <div className="flex justify-between text-[11px] text-emerald-600 font-bold bg-emerald-50/50 p-2 border-l-2 border-emerald-500 pl-3">
                    <div className="flex flex-col">
                        <span className="flex items-center gap-2 text-[10px] uppercase">
                            <Tag className="w-3 h-3" /> Promotion Applied
                        </span>
                        <span className="text-[9px] font-medium opacity-80 uppercase tracking-wider">
                            Code: {promoCode} {appliedPromo?.discountType === 'percentage' ? `(-${appliedPromo.discountValue}%)` : ''}
                        </span>
                    </div>
                    <span className="flex items-center">-{formatVND(calculateTotals.discountAmount)}</span>
                </div>

                {/* BƯỚC 4: SỐ TIỀN SAU KHI TRỪ DISCOUNT (NET BASE AMOUNT) */}
                <div className="flex justify-between text-[11px] font-black text-zinc-900 uppercase border-y border-zinc-100 py-3 bg-zinc-50/50 px-2 rounded-lg">
                    <div className="flex items-center gap-2">
                        <Calculator className="w-3 h-3 text-zinc-400" />
                        <span>Net Base Amount</span>
                    </div>
                    <span>{formatVND(calculateTotals.subtotal - calculateTotals.discountAmount)}</span>
                </div>
            </div>
        )}

        {/* BƯỚC 5: THUẾ & PHÍ (TÍNH TRÊN NET BASE AMOUNT) */}
        <div className="space-y-1 pt-1">
            <div className="flex justify-between text-[10px] text-zinc-400 font-bold uppercase">
                <div className="flex items-center gap-2">
                    <ShieldCheck className="w-3 h-3 opacity-50" />
                    <span>VAT & Service Charge (13%)</span>
                </div>
                <span>{formatVND(calculateTotals.vat + calculateTotals.serviceCharge)}</span>
            </div>
            <p className="text-[8px] text-zinc-300 italic">*Calculated on net rate after discount</p>
        </div>
    </div>
</div>

                {/* Manifest 4: Note */}
                {walkInForm.note && (
                    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100/50 relative">
                        <div className="absolute -top-2 left-4 bg-amber-100 text-amber-700 text-[7px] font-black px-2 py-0.5 rounded uppercase">Special Request</div>
                        <p className="text-[10px] text-zinc-700 italic leading-relaxed">"{walkInForm.note}"</p>
                    </div>
                )}
            </div>

            {/* Footer: Grand Total & Submit */}
            <div className="p-8 bg-zinc-50 border-t border-stone-100 space-y-6">
                <div className="bg-zinc-900 rounded-[2rem] p-6 text-center shadow-2xl relative overflow-hidden group">
                    <Crown className="absolute -right-4 -bottom-4 w-24 h-24 text-white opacity-5 group-hover:scale-110 transition-transform" />
                    <p className="text-[9px] font-black uppercase tracking-[0.4em] text-zinc-500 mb-1">Final Settlement Amount</p>
                    <p className="text-4xl font-serif text-amber-400 font-black tracking-tighter">
                        {formatVND(calculateTotals.grandTotal)}
                    </p>
                </div>
            
                <div className="grid grid-cols-2 gap-4">
                    <button type="button" onClick={() => setWalkInForm({ ...walkInForm, paymentMethod: 'cash' })} 
                            className={`py-4 rounded-2xl border-2 font-black text-[10px] uppercase transition-all flex flex-col items-center gap-1 ${walkInForm.paymentMethod === 'cash' ? 'bg-zinc-900 border-zinc-900 text-white shadow-xl scale-[1.02]' : 'bg-white border-zinc-100 text-zinc-400 hover:border-stone-300'}`}>
                        <Banknote className="w-5 h-5" /> Cash Payment
                    </button>
                    <button type="button" onClick={() => setWalkInForm({ ...walkInForm, paymentMethod: 'transfer' })} 
                            className={`py-4 rounded-xl border-2 font-black text-[10px] uppercase transition-all flex flex-col items-center gap-1 ${walkInForm.paymentMethod === 'transfer' ? 'bg-zinc-900 border-zinc-900 text-white shadow-xl scale-[1.02]' : 'bg-white border-zinc-100 text-zinc-400 hover:border-stone-300'}`}>
                        <CreditCard className="w-5 h-5" /> Bank Transfer
                    </button>
                </div>

                <button type="submit" disabled={loading} 
                        className="w-full py-6 bg-zinc-900 text-white font-black uppercase tracking-[0.6em] text-[11px] rounded-[2rem] hover:bg-emerald-600 transition-all shadow-2xl flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50">
                    {loading ? "COMMITTING..." : <>COMMIT RESERVATION </>}
                </button>
            </div>
        </div>
    </div>
                        </form>
                    </div>
                </div>
            )}
{/* --- VIEW DETAILS MODAL (ULTIMATE DETAILED MANIFEST) --- */}
{isDetailsModalOpen && viewingBooking && (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/90 backdrop-blur-md p-4 animate-in fade-in">
        <div className="bg-white w-full max-w-2xl shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] rounded-[2.5rem] overflow-hidden flex flex-col max-h-[92vh] border border-zinc-100 animate-in zoom-in-95 duration-500 text-left">
            
            {/* 1. ARTISTIC HEADER (Giữ nguyên phong cách sang trọng) */}
            <div className="bg-zinc-900 text-white p-8 relative shrink-0">
                <div className="absolute right-0 top-0 p-8 opacity-10 rotate-12"><Crown className="w-24 h-24" /></div>
                <div className="flex justify-between items-start relative z-10">
                    <div>
                        <p className="text-[9px] font-black uppercase tracking-[0.5em] text-amber-500 mb-2">Registry Record</p>
                        <h2 className="text-3xl font-serif italic tracking-tight">Stay Manifest</h2>
                        <div className="mt-4 flex items-center gap-3">
                            <span className="px-3 py-1 bg-white/10 rounded-full text-[10px] font-mono font-bold border border-white/10 uppercase">#{viewingBooking.bookingCode}</span>
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                                viewingBooking.status === 'checked_in' ? 'bg-indigo-500 shadow-lg shadow-indigo-500/20' : 
                                viewingBooking.status === 'confirmed' ? 'bg-emerald-500 shadow-lg shadow-emerald-500/20' : 'bg-zinc-500'
                            }`}>
                                {viewingBooking.status?.replace('_', ' ')}
                            </span>
                        </div>
                    </div>
                    <button onClick={() => setIsDetailsModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-all group">
                        <XCircle className="w-8 h-8 text-zinc-600 group-hover:text-rose-400" />
                    </button>
                </div>
            </div>

            {/* 2. BODY CONTENT (Cuộn trang mượt mà) */}
            <div className="p-8 overflow-y-auto custom-scrollbar space-y-10 bg-[#FDFDFD]">
                
                {/* TẦNG 1: GUEST IDENTITY */}
                <div className="space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-600 flex items-center gap-2"><User className="w-3.5 h-3.5" /> Guest Identity</p>
                    <div className="bg-zinc-50/80 p-5 rounded-2xl border border-zinc-100 grid grid-cols-2 gap-x-10 gap-y-4 shadow-inner">
                        <DetailRow label="Full Legal Name" value={viewingBooking.customer?.fullName || viewingBooking.fullName} />
                        <DetailRow label="Document ID" value={viewingBooking.customer?.citizenId || viewingBooking.citizenId || 'N/A'} />
                        <DetailRow label="Contact Phone" value={viewingBooking.customer?.phone || viewingBooking.phone} />
                        <DetailRow label="Email Address" value={viewingBooking.customer?.email || viewingBooking.email} />
                    </div>
                </div>

                {/* TẦNG 2: STAY SPECIFICATION */}
                <div className="space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-600 flex items-center gap-2"><Home className="w-3.5 h-3.5" /> Stay Specification</p>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2 p-4 bg-white border border-zinc-100 rounded-2xl flex items-center gap-4 shadow-sm">
                            <div className="p-2 bg-zinc-900 rounded-lg text-amber-500"><Home className="w-5 h-5" /></div>
                            <div>
                                <p className="text-[8px] font-black text-zinc-400 uppercase leading-none mb-1">Suite Allocation</p>
                                <p className="text-xs font-bold text-zinc-900 uppercase">
                                    {viewingBooking.room?.roomType?.name} (Unit {viewingBooking.room?.roomNumber})
                                </p>
                            </div>
                        </div>
                        <div className="p-4 bg-white border border-zinc-100 rounded-2xl shadow-sm">
                            <p className="text-[8px] font-black text-zinc-400 uppercase mb-1">Schedule</p>
                            <p className="text-[11px] font-bold">{formatDate(viewingBooking.checkInDate)} — {formatDate(viewingBooking.checkOutDate)}</p>
                        </div>
                        <div className="p-4 bg-zinc-50 border border-zinc-100 rounded-2xl shadow-sm flex justify-between items-center">
                            <div>
                                <p className="text-[8px] font-black text-zinc-400 uppercase mb-1">Occupancy</p>
                                <p className="text-[11px] font-bold">{viewingBooking.numGuests} Person(s)</p>
                            </div>
                            <Users className="w-4 h-4 text-zinc-300" />
                        </div>
                    </div>
                </div>

                {/* TẦNG 3: PREMIUM SERVICES (HIỆN CHI TIẾT DỊCH VỤ) */}
                {viewingBooking.services && viewingBooking.services.length > 0 && (
                    <div className="space-y-4">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-600 flex items-center gap-2"><Sparkles className="w-3.5 h-3.5" /> Service Enhancements</p>
                        <div className="grid grid-cols-1 gap-2">
                            {viewingBooking.services.map((s: any) => (
                                <div key={s.id} className="flex justify-between items-center p-3.5 bg-zinc-50 rounded-xl border border-zinc-100 group transition-all hover:border-amber-200">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                        <span className="text-[10px] font-bold text-zinc-800 uppercase tracking-tight">{s.name}</span>
                                    </div>
                                    <span className="text-[10px] font-black text-zinc-900">{formatVND(s.price)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* TẦNG 4: SPECIAL REQUESTS (HIỆN GHI CHÚ) */}
                {viewingBooking.specialRequests && (
                    <div className="space-y-4">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-600 flex items-center gap-2"><MessageSquare className="w-3.5 h-3.5" /> Registry Notes</p>
                        <div className="p-5 bg-amber-50/50 rounded-2xl border border-amber-100/50 italic text-[11px] text-zinc-700 leading-relaxed relative overflow-hidden">
                            <span className="relative z-10">"{viewingBooking.specialRequests}"</span>
                            <FileText className="absolute right-2 bottom-2 w-8 h-8 text-amber-200 opacity-20" />
                        </div>
                    </div>
                )}

                {/* TẦNG 5: TÀI CHÍNH (FULL BREAKDOWN) */}
                <div className="space-y-6 pt-6 border-t border-dashed border-zinc-200">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-600 flex items-center gap-2"><Calculator className="w-3.5 h-3.5" /> Accounting Protocol</p>
                    
                    <div className="space-y-4 px-1">
                        {/* 5.1 Phân tách tiền phòng và dịch vụ */}
                        <div className="space-y-3">
                            <div className="flex justify-between text-xs items-center">
                                <span className="text-zinc-500 italic">Accommodation Base (Gross)</span>
                                <span className="font-bold text-zinc-900">
                                    {/* Công thức bóc tách: (Tổng / 1.13) + Giảm giá - Dịch vụ */}
                                    {formatVND(
                                        (viewingBooking.totalPrice / 1.13) + 
                                        (Number(viewingBooking.discountAmount) || 0) - 
                                        (viewingBooking.services?.reduce((sum:any, s:any) => sum + Number(s.price), 0) || 0)
                                    )}
                                </span>
                            </div>
                            
                            {viewingBooking.services && viewingBooking.services.length > 0 && (
                                <div className="flex justify-between text-xs items-center">
                                    <span className="text-zinc-500 italic">Total Service Enhancements</span>
                                    <span className="font-bold text-zinc-900">
                                        +{formatVND(viewingBooking.services?.reduce((sum:any, s:any) => sum + Number(s.price), 0) || 0)}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* 5.2 DÒNG GIẢM GIÁ CHI TIẾT */}
                        {(viewingBooking.promoCode || Number(viewingBooking.discountAmount) > 0) && (
                            <div className="space-y-3">
                                <div className="flex justify-between text-[11px] text-emerald-600 font-bold bg-emerald-50/50 p-4 border-l-4 border-emerald-500 rounded-r-2xl">
                                    <div className="flex flex-col text-left">
                                        <span className="flex items-center gap-2 text-[10px] uppercase tracking-wider"><Tag className="w-3.5 h-3.5" /> Strategic Yield Applied</span>
                                        <span className="text-[9px] font-black opacity-70 uppercase mt-1">
                                            Code: {viewingBooking.promoCode || 'REWARD'} 
                                            {viewingBooking.discountValue ? ` (-${viewingBooking.discountValue}${viewingBooking.discountType === 'percentage' ? '%' : '₫'})` : ''}
                                        </span>
                                    </div>
                                    <span className="text-sm">-{formatVND(viewingBooking.discountAmount || 0)}</span>
                                </div>

                                {/* NET BASE AMOUNT (TIỀN SAU GIẢM) */}
                                <div className="bg-zinc-900 text-white p-5 rounded-2xl shadow-xl flex justify-between items-center relative overflow-hidden">
                                    <div className="absolute right-[-10px] bottom-[-10px] opacity-10"><ShieldCheck className="w-16 h-16" /></div>
                                    <div className="text-left relative z-10">
                                        <p className="text-[8px] font-black uppercase tracking-[0.3em] text-amber-500 mb-1">Net Base Amount</p>
                                        <p className="text-[10px] text-white/50 italic leading-none">Actual taxable rate</p>
                                    </div>
                                    <span className="text-lg font-black tracking-tight relative z-10">{formatVND(viewingBooking.totalPrice / 1.13)}</span>
                                </div>
                            </div>
                        )}

                        {/* 5.3 THUẾ & PHỤ PHÍ */}
                        <div className="pt-2 space-y-2 border-t border-zinc-50">
                            <div className="flex justify-between text-[10px] text-zinc-400 font-black uppercase tracking-widest">
                                <div className="flex items-center gap-2">
                                    <ShieldCheck className="w-3.5 h-3.5 opacity-40 text-zinc-900" />
                                    <span>VAT & Service Charge (13%)</span>
                                </div>
                                <span className="text-zinc-900">{formatVND(viewingBooking.totalPrice * 0.13 / 1.13)}</span>
                            </div>
                            
                            {Number(viewingBooking.extraFee) > 0 && (
                                <div className="flex justify-between text-[11px] text-rose-500 font-bold bg-rose-50 p-3 rounded-xl border-l-4 border-rose-500">
                                    <span className="flex items-center gap-2 uppercase text-[9px]"><AlertTriangle className="w-3.5 h-3.5" /> Incidental Settlement</span>
                                    <span>+{formatVND(viewingBooking.extraFee)}</span>
                                </div>
                            )}
                        </div>

                        {/* 5.4 TỔNG CỘNG CUỐI CÙNG */}
                        <div className="pt-8 mt-4 border-t-2 border-zinc-900 flex justify-between items-end relative">
                            <div className="flex flex-col text-left">
                                <span className="text-[11px] font-black uppercase tracking-[0.5em] text-zinc-400 leading-none">Total Settlement</span>
                                <span className="text-[8px] text-zinc-400 uppercase mt-2 font-bold tracking-widest">Via {viewingBooking.source} Protocol</span>
                            </div>
                            <span className="text-4xl font-serif font-black text-zinc-900 tabular-nums tracking-tighter">
                                {formatVND(Number(viewingBooking.totalPrice) + Number(viewingBooking.extraFee || 0))}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 6. LOG DATA */}
                <div className="flex justify-between items-center text-[8px] font-black text-zinc-300 uppercase tracking-widest px-2 pt-4 border-t border-zinc-50">
                    <span>Registry Created: {new Date(viewingBooking.createdAt).toLocaleString()}</span>
                    <span>System Auth ID: {viewingBooking.id?.slice(0, 8)}...</span>
                </div>
            </div>

            {/* 3. ACTION FOOTER */}
            <div className="p-8 bg-zinc-50 border-t border-zinc-100 flex justify-end shrink-0 gap-4">
                <button 
                    onClick={() => window.print()} 
                    className="px-8 py-4 bg-white border border-zinc-200 text-zinc-900 font-black uppercase text-[10px] tracking-widest rounded-[2rem] hover:bg-zinc-50 transition-all flex items-center gap-2"
                >
                    <FileText className="w-4 h-4" /> Print Folio
                </button>
                <button onClick={() => setIsDetailsModalOpen(false)} className="px-14 py-4 bg-zinc-900 text-white font-black uppercase text-[11px] tracking-[0.5em] rounded-[2rem] hover:bg-amber-600 shadow-2xl transition-all active:scale-95">
                    Close Folio
                </button>
            </div>
        </div>
    </div>
)}
{/* --- BALANCED & PROFESSIONAL SETTLEMENT MODAL (CHECK-OUT EDITION) --- */}
{isCheckoutModalOpen && checkoutBooking && (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/90 backdrop-blur-md p-4 animate-in fade-in duration-500">
        <div className="bg-white w-full max-w-xl shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] rounded-[3rem] overflow-hidden flex flex-col max-h-[95vh] border border-stone-200 animate-in zoom-in-95 duration-500 text-left">
            
            {/* 1. Header Protocol */}
            <div className="p-8 border-b bg-zinc-50 flex justify-between items-center px-10 shrink-0">
                <div className="flex items-center gap-5">
                    <div className="p-3 bg-zinc-900 rounded-2xl shadow-xl">
                        <Receipt className="w-6 h-6 text-amber-500" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-serif font-black text-zinc-900 leading-none">Final Settlement</h2>
                        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.3em] mt-2">
                            Folio: #{checkoutBooking.bookingCode} • Suite {checkoutBooking.room?.roomNumber}
                        </p>
                    </div>
                </div>
                <button onClick={() => setIsCheckoutModalOpen(false)} className="p-2 hover:bg-rose-50 rounded-full transition-all group">
                    <XCircle className="w-8 h-8 text-zinc-200 group-hover:text-rose-500" />
                </button>
            </div>

            <div className="p-10 space-y-10 overflow-y-auto custom-scrollbar flex-1 bg-white">
                
                {/* 2. Guest & Stay Summary Card */}
                <div className="flex justify-between items-center p-6 bg-zinc-900 rounded-3xl text-white relative overflow-hidden shadow-2xl">
                    <Crown className="absolute -right-4 -bottom-4 w-20 h-20 opacity-10 rotate-12" />
                    <div className="relative z-10">
                        <p className="text-[8px] font-black uppercase tracking-[0.4em] text-amber-500 mb-2">Guest Identity</p>
                        <p className="text-lg font-serif italic">{checkoutBooking.customer?.fullName || checkoutBooking.fullName}</p>
                    </div>
                    <div className="text-right relative z-10">
                        <p className="text-[8px] font-black uppercase tracking-[0.4em] text-zinc-500 mb-2">Stay Record</p>
                        <p className="text-[10px] font-bold font-mono text-zinc-300 uppercase">
                            {formatDate(checkoutBooking.checkInDate)} — {formatDate(checkoutBooking.checkOutDate)}
                        </p>
                    </div>
                </div>

                {/* 3. Incidental Settlement Protocol (PHẦN BẠN CẦN) */}
                <div className="space-y-6">
                    <div className="flex justify-between items-end px-1 border-b border-zinc-100 pb-3">
                        <label className="text-[10px] font-black uppercase text-zinc-900 tracking-[0.2em] flex items-center gap-2">
                            <Plus className="w-3 h-3 text-amber-600" /> Extra Incidentals
                        </label>
                        <span className="text-[8px] font-bold text-zinc-400 uppercase italic">Manual Ledger Entry</span>
                    </div>

                    {/* Input Tiền phụ phí */}
                    <div className="relative group">
                        <div className="absolute left-6 top-1/2 -translate-y-1/2 p-2.5 bg-zinc-950 rounded-xl shadow-lg group-focus-within:bg-amber-600 transition-colors">
                            <Banknote className="w-5 h-5 text-white" />
                        </div>
                        <input 
                            type="text" 
                            inputMode="numeric"
                            className="w-full p-6 pl-20 bg-zinc-50 border-2 border-zinc-100 rounded-[2rem] text-4xl font-serif font-black text-zinc-900 outline-none focus:border-zinc-900 focus:bg-white transition-all shadow-inner placeholder:text-zinc-200" 
                            value={formatInputNumber(extraFee.toString())} 
                            placeholder="0" 
                            onChange={(e) => setExtraFee(parseInputNumber(e.target.value))} 
                        />
                        <span className="absolute right-8 top-1/2 -translate-y-1/2 text-zinc-300 font-serif text-xl italic pointer-events-none">Vnd</span>
                    </div>

                    {/* CHỌN PHƯƠNG THỨC THANH TOÁN: Luôn hiển thị để chuyên nghiệp */}
                    <div className="space-y-4 pt-2">
                        <p className="text-[9px] font-black uppercase text-zinc-400 tracking-[0.3em] ml-1 flex items-center gap-2">
                            <ShieldCheck className="w-3.5 h-3.5 opacity-40" /> Incidental Payment Protocol
                        </p>
                        <div className="grid grid-cols-2 gap-4">
                            <button 
                                type="button" 
                                onClick={() => setExtraFeePaymentMethod('cash')}
                                className={`py-5 rounded-2xl border-2 font-black text-[10px] uppercase tracking-[0.2em] transition-all flex flex-col items-center gap-2 ${
                                    extraFeePaymentMethod === 'cash' 
                                    ? 'bg-zinc-950 border-zinc-950 text-amber-400 shadow-2xl scale-[1.02]' 
                                    : 'bg-white border-zinc-100 text-zinc-400 hover:border-zinc-300'
                                }`}
                            >
                                <DollarSign className="w-5 h-5" /> Cash Payment
                            </button>
                            <button 
                                type="button" 
                                onClick={() => setExtraFeePaymentMethod('transfer')}
                                className={`py-5 rounded-2xl border-2 font-black text-[10px] uppercase tracking-[0.2em] transition-all flex flex-col items-center gap-2 ${
                                    extraFeePaymentMethod === 'transfer' 
                                    ? 'bg-zinc-950 border-zinc-950 text-amber-400 shadow-2xl scale-[1.02]' 
                                    : 'bg-white border-zinc-100 text-zinc-400 hover:border-zinc-300'
                                }`}
                            >
                                <CreditCard className="w-5 h-5" /> Bank Transfer
                            </button>
                        </div>
                    </div>

                    <textarea 
                        placeholder="Add remarks for extra fees (Minibar, Damages, Late Checkout...)" 
                        className="w-full p-5 bg-zinc-50 border border-zinc-100 rounded-3xl text-xs font-medium outline-none h-24 resize-none italic shadow-inner focus:border-zinc-900 transition-all" 
                        value={extraFeeNotes} 
                        onChange={(e) => setExtraFeeNotes(e.target.value)} 
                    />
                </div>

                {/* 4. Accounting Ledger Breakdown */}
                <div className="p-8 bg-zinc-50/50 border border-zinc-100 rounded-[2.5rem] space-y-6">
                    <p className="text-[9px] font-black text-zinc-400 uppercase tracking-[0.4em] border-b border-zinc-100 pb-3 flex items-center gap-2">
                        <Calculator className="w-3.5 h-3.5" /> Settlement Ledger Breakdown
                    </p>
                    
                    <div className="space-y-4 px-1">
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-zinc-500 font-medium italic">Original Room Manifest (Net)</span>
                            <span className="text-zinc-900 font-bold font-mono">{formatVND(checkoutBooking.totalPrice / 1.13)}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-zinc-500 font-medium italic">Taxes & Service Registry (13%)</span>
                            <span className="text-zinc-900 font-bold font-mono">{formatVND(checkoutBooking.totalPrice * 0.13 / 1.13)}</span>
                        </div>
                        {extraFee > 0 && (
                            <div className="flex justify-between items-center p-4 bg-zinc-900 rounded-2xl animate-in slide-in-from-right-4 duration-500">
                                <div className="text-left">
                                    <span className="uppercase text-[8px] font-black flex items-center gap-2 text-amber-500"><AlertTriangle className="w-3 h-3" /> Incidental Protocol</span>
                                    <span className="text-[9px] text-zinc-400 font-bold uppercase mt-0.5 tracking-tighter italic">Settled via {extraFeePaymentMethod}</span>
                                </div>
                                <span className="text-white font-black font-mono">+{formatVND(extraFee)}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 5. Final Execution Footer */}
            <div className="p-10 bg-zinc-50 border-t border-zinc-100 space-y-6 shrink-0">
                <div className="bg-zinc-950 p-8 rounded-[2.5rem] text-white flex justify-between items-center shadow-2xl relative overflow-hidden group">
                    <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:scale-110 transition-transform duration-1000">
                        <ShieldCheck className="w-28 h-28" />
                    </div>
                    <div className="relative z-10 text-left">
                        <p className="text-[10px] font-black uppercase text-amber-500 tracking-[0.4em] mb-2">Total Balance Due</p>
                        <p className="text-5xl font-serif font-black text-amber-400 tracking-tighter tabular-nums leading-none">
                            {formatVND(Number(checkoutBooking.totalPrice) + Number(extraFee))}
                        </p>
                    </div>
                    <div className="relative z-10 p-4 bg-white/5 rounded-2xl border border-white/10 hidden md:block group-hover:bg-emerald-500/10 transition-colors">
                        <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                    </div>
                </div>

                <button 
                    onClick={handleFinalCheckOut} 
                    disabled={loading} 
                    className="w-full py-7 bg-zinc-900 text-white font-black uppercase text-[11px] tracking-[0.6em] rounded-[2.5rem] hover:bg-emerald-600 shadow-2xl transition-all flex items-center justify-center gap-4 active:scale-[0.98] disabled:opacity-50"
                >
                    {loading ? "SYNCHRONIZING..." : <>EXECUTE FINAL CHECK-OUT <ArrowRight className="w-4 h-4" /></>}
                </button>
            </div> 
        </div> 
    </div> 
)} </main> 
</div> 
    );
};

// ==========================================
// 5. HELPER COMPONENTS (THE PROTOCOL SUITE)
// ==========================================
const NavItem = ({ icon: Icon, label, active = false, onClick, color = "text-zinc-500" }: any) => (
    <button 
        onClick={onClick} 
        className={`w-full flex items-start px-6 py-4 rounded-sm text-[10px] font-bold uppercase tracking-[0.2em] transition-all group relative ${
            active ? 'bg-white/5 text-amber-500 shadow-xl' : `hover:bg-white/5 hover:text-white ${color}`
        }`}
    >
        <div className="flex-shrink-0 w-6 flex justify-center mr-4 mt-0.5">
            <Icon className={`w-4 h-4 transition-colors ${active ? 'text-amber-500' : 'text-zinc-500 group-hover:text-white'}`} />
        </div>
        
        <span className="leading-relaxed text-left flex-grow break-words max-w-[120px]">
            {label}
        </span>

        {active && (
            <div className="absolute right-0 top-0 bottom-0 w-1 bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"></div>
        )}
    </button>
);


const Section = ({ title, icon: Icon, children }: any) => (
    <section className="bg-white p-8 rounded-[2rem] shadow-sm border border-stone-100 transition-all text-left">
        <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-zinc-50 rounded-2xl text-zinc-900 shadow-inner"><Icon className="w-5 h-5" /></div>
            <h2 className="text-md font-black text-zinc-900 uppercase tracking-widest">{title}</h2>
        </div>
        {children}
    </section>
);

const SidebarManifestItem = ({ label, value }: { label: string, value: string }) => (
    <div className="min-w-0 pr-2">
        <p className="text-[8px] font-black text-zinc-400 uppercase tracking-tighter mb-0.5">{label}</p>
        <p className={`text-[11px] font-bold truncate uppercase ${value ? 'text-zinc-900' : 'text-zinc-300 italic'}`}>{value || 'Pending...'}</p>
    </div>
);

const ModalInputField = ({ label, value, onChange, placeholder, error }: any) => (
    <div className="space-y-2 text-left">
        <label className="text-[9px] font-black uppercase text-zinc-400 tracking-widest ml-1">{label}</label>
        <input
            onChange={onChange}
            value={value}
            placeholder={placeholder}
            className={`w-full px-5 py-4 bg-zinc-50 border rounded-2xl text-xs font-semibold outline-none transition-all shadow-inner 
                ${error ? 'border-rose-500 bg-rose-50' : 'border-zinc-200 focus:border-zinc-900'}`}
        />
        {error && <p className="text-[8px] font-bold text-rose-500 ml-2 uppercase italic">{error}</p>}
    </div>
);

const ModalDateInput = ({ label, value, onChange, min }: any) => (
    <div className="space-y-2 text-left">
        <label className="text-[9px] font-black uppercase text-zinc-400 ml-1">{label}</label>
        <input 
            type="date" 
            value={value} 
            onChange={onChange} 
            min={min}
            className="w-full p-4 bg-zinc-50 border border-zinc-200 rounded-2xl text-xs font-bold outline-none uppercase h-[48px]" 
        />
    </div>
);

const DetailRow = ({ label, value }: { label: string, value: string }) => (
    <div className="flex flex-col text-left">
        <span className="text-[8px] font-black text-zinc-400 uppercase tracking-widest leading-none mb-1.5">{label}</span>
        <span className="text-[11px] font-bold text-zinc-900 uppercase tracking-tight truncate">
            {value || '---'}
        </span>
    </div>
);

export default ReservationsPage;
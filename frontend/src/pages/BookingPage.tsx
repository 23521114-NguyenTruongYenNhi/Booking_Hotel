import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft, CheckCircle, X, Copy, Clock, ChevronRight,
    User, Calendar, Home, Mail, Phone, Sparkles, FileText, ShieldCheck, Lock,
    ArrowRight, Check, Fingerprint, Landmark, Crown, ClipboardCheck, Info,
    AlertTriangle, Tag, Loader2, AlertCircle, Receipt, Calculator, CheckCircle2, XCircle 
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { api } from '../api';

const BookingPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const roomId = searchParams.get('roomId');
    const roomName = searchParams.get('roomName') || 'Executive Suite';
    const basePrice = Number(searchParams.get('price')) || 0;
    const urlCheckIn = searchParams.get('checkIn') || '';
    const urlCheckOut = searchParams.get('checkOut') || '';
    const roomNoFromUrl = searchParams.get('roomNumber');

    // 1. STATE MANAGEMENT
    const [formData, setFormData] = useState({
        fullName: '', email: '', phone: '', citizenId: '',
        checkInDate: urlCheckIn,
        checkOutDate: urlCheckOut,
        numGuests: 1, note: ''
    });

    const [appliedPromo, setAppliedPromo] = useState<any>(null);
    const [promoCode, setPromoCode] = useState('');
    const [dbServices, setDbServices] = useState<any[]>([]);
    const [selectedServices, setSelectedServices] = useState<string[]>([]);
    const [step, setStep] = useState<'form' | 'payment' | 'success'>('form');
    const [showTerms, setShowTerms] = useState(false);
    const [loading, setLoading] = useState(false);
    const [bookingCode, setBookingCode] = useState('');
    const [copied, setCopied] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [timeLeft, setTimeLeft] = useState(900);
    const today = new Date().toISOString().split('T')[0];

    // 2. DATA FETCHING
    useEffect(() => {
        const fetchServices = async () => {
            try {
                const res = await api.getServices();
                const data = Array.isArray(res) ? res : (res?.data || []);
                const activeOnes = data.filter((s: any) => s.isActive || s.is_active || s.isActive === 1);
                setDbServices(activeOnes);
            } catch (err) { console.error("Failed to fetch services", err); }
        };
        fetchServices();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (!roomId) navigate('/');
    }, [roomId, navigate]);

    useEffect(() => {
        if (step === 'payment' && timeLeft > 0) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [step, timeLeft]);

    // 3. LOGIC HANDLERS
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const toggleService = (id: string) => {
        setSelectedServices(prev => 
            prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
        );
    };

   // Updated validateForm in BookingPage.tsx
    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        // 1. Legal Name: Letters and spaces only, 2-50 characters
        const nameRegex = /^[a-zA-ZÀ-ỹ\s]{2,50}$/;
        if (!formData.fullName.trim()) {
            newErrors.fullName = "Full name is required";
        } else if (!nameRegex.test(formData.fullName)) {
            newErrors.fullName = "Invalid name (no numbers or special characters allowed)";
        }

        // 2. Official Email: Standard email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!emailRegex.test(formData.email)) {
            newErrors.email = "Please enter a valid email address";
        }

        // 3. Contact Phone: Vietnam format (10 digits)
        const phoneRegex = /^(01|03|05|07|08|09|02)\d{8}$/;
        if (!formData.phone.trim()) {
            newErrors.phone = "Phone number is required";
        } else if (!phoneRegex.test(formData.phone)) {
            newErrors.phone = "Invalid phone (must be 10 digits starting with 0x)";
        }

        // 4. Citizen ID / Passport: Exactly 9 or 12 digits
        const idRegex = /^(\d{9}|\d{12})$/;
        if (!formData.citizenId.trim()) {
            newErrors.citizenId = "ID/Passport number is required";
        } else if (!idRegex.test(formData.citizenId)) {
            newErrors.citizenId = "ID must be 9 or 12 digits";
        }

        // 5. Stay Schedule: Check-out must be after Check-in
        if (!formData.checkInDate || !formData.checkOutDate) {
            newErrors.dates = "Check-in and Check-out dates are required";
        } else {
            const checkIn = new Date(formData.checkInDate);
            const checkOut = new Date(formData.checkOutDate);
            if (checkOut <= checkIn) {
                newErrors.dates = "Departure must be at least 1 day after arrival";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
 
    const handleOpenTerms = (e: React.MouseEvent) => {
        e.preventDefault();
        if (validateForm()) {
            setShowTerms(true);
        } else {
            // Nếu form chưa hợp lệ, tự động cuộn lên đầu để khách thấy lỗi
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // 4. CALCULATION LOGIC
    const calculateTotal = () => {
        const start = new Date(formData.checkInDate);
        const end = new Date(formData.checkOutDate);
        let nights = 1;
        if (formData.checkInDate && formData.checkOutDate && !isNaN(start.getTime()) && !isNaN(end.getTime())) {
            const diff = Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
            nights = diff > 0 ? diff : 1;
        }
        const roomTotal = basePrice * nights;
        const servicesTotal = selectedServices.reduce((sum, id) => {
            const s = dbServices.find(item => item.id === id);
            return sum + (Number(s?.price) || 0);
        }, 0);

        const subtotal = roomTotal + servicesTotal;

        let discountAmount = 0;
        if (appliedPromo) {
            if (appliedPromo.discountType === 'percentage') {
                discountAmount = (subtotal * Number(appliedPromo.discountValue)) / 100;
            } else {
                discountAmount = Number(appliedPromo.discountValue);
            }
        }

        const netBaseAmount = Math.max(0, subtotal - discountAmount);
        const vat = Math.round(netBaseAmount * 0.08);
        const serviceCharge = Math.round(netBaseAmount * 0.05);
        const grandTotal = netBaseAmount + vat + serviceCharge;

        return { nights, roomTotal, servicesTotal, subtotal, discountAmount, netBaseAmount, vat, serviceCharge, grandTotal };
    };

    const totals = calculateTotal();
    const transferContent = `RUBY ${formData.phone.slice(-4) || 'BOOK'}`;

    if (step === 'success') return <SuccessStep formData={formData} bookingCode={bookingCode} totals={totals} roomName={roomName} navigate={navigate} />;
    
    if (step === 'payment') return (
        <PaymentStep 
            {...totals} 
            timeLeft={timeLeft} 
            transferContent={transferContent} 
            copied={copied} 
            setCopied={setCopied} 
            loading={loading} 
            roomName={roomName}
            displayRoomNumber={roomNoFromUrl || 'TBA'}
            formData={formData}
            dbServices={dbServices}
            selectedServices={selectedServices}
            navigate={navigate}
            setStep={setStep}
            setBookingCode={setBookingCode}
            api={api}
            roomId={roomId}
            promoCode={promoCode}
            appliedPromo={appliedPromo}
            onComplete={async () => {
                setLoading(true);
                try {
                    const payload = { 
                        ...formData, roomId, 
                        numGuests: Number(formData.numGuests), 
                        totalPrice: totals.grandTotal, 
                        selectedServices,
                        promoCode: appliedPromo ? promoCode : undefined
                    };
                    const res = await api.createBooking(payload);
                    setBookingCode(res.bookingCode || 'BK-' + Date.now());
                    setStep('success');
                } catch (err) { alert("Booking failed."); }
                finally { setLoading(false); }
            }}
        />
    );

    return (
        <div className="min-h-screen bg-[#F8F9FA] font-sans text-zinc-900 pb-12 text-left">
            {showTerms && <TermsModal onCancel={() => setShowTerms(false)} onAccept={() => { setShowTerms(false); setStep('payment'); window.scrollTo(0, 0); }} />}
            
            <header className="bg-white/90 backdrop-blur-md border-b border-stone-100 py-3 px-6 md:px-12 flex justify-between items-center sticky top-0 z-40">
                <BrandLogo variant="dark" size="sm" />
                <div className="hidden lg:flex items-center gap-8">
                    <ProgressStep number="01" label="Manifest" active />
                    <ProgressStep number="02" label="Settlement" />
                    <ProgressStep number="03" label="Done" />
                </div>
                <button onClick={() => navigate('/')} className="text-[9px] font-black uppercase tracking-widest text-zinc-400 hover:text-zinc-900 flex items-center gap-1">
                    <ArrowLeft className="w-3 h-3" /> Exit
                </button>
            </header>

            <div className="max-w-5xl mx-auto p-4 mt-4">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-7 space-y-6">
                        <Section title="Guest Identification" icon={Fingerprint}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <InputField label="Legal Name" name="fullName" value={formData.fullName} onChange={handleChange} error={errors.fullName} />
                                <InputField label="Official Email" name="email" value={formData.email} onChange={handleChange} error={errors.email} />
                                <InputField label="Contact Phone" name="phone" value={formData.phone} onChange={handleChange} error={errors.phone} />
                                <InputField label="ID / Passport" name="citizenId" value={formData.citizenId} onChange={handleChange} error={errors.citizenId} />
                            </div>
                        </Section>

                        <Section title="Stay Schedule" icon={Calendar}>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                                <DateInput label="Check-in" name="checkInDate" value={formData.checkInDate} onChange={handleChange} min={today}/>
                                <DateInput label="Check-out" name="checkOutDate" value={formData.checkOutDate} onChange={handleChange} min={formData.checkInDate || today} />
                                <div className="space-y-1">
                                    <label className="text-[9px] font-bold uppercase text-zinc-400 ml-1">Adults</label>
                                    <select name="numGuests" value={formData.numGuests} onChange={handleChange} className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-bold outline-none h-[42px] cursor-pointer">
                                        {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} Pax</option>)}
                                    </select>
                                </div>
                            </div>
                            {errors.dates && <p className="text-[10px] text-red-500 font-bold mt-2 ml-1 italic">{errors.dates}</p>}
                        </Section>

                        <Section title="Strategic Promotion" icon={Sparkles}>
                            <PromotionSection 
                                onApply={(promo: any) => { setAppliedPromo(promo); setPromoCode(promo.code); }} 
                                onRemove={() => { setAppliedPromo(null); setPromoCode(''); }} 
                            />
                        </Section>

                        <Section title="Premium Upgrades" icon={Crown}>
                            <div className="space-y-2">
                                {dbServices.map(s => {
                                    const isSelected = selectedServices.includes(s.id);
                                    return (
                                        <div key={s.id} onClick={() => toggleService(s.id)} className={`flex items-center justify-between p-3 border rounded-xl cursor-pointer transition-all ${isSelected ? 'border-amber-500 bg-amber-50/20' : 'border-zinc-100 bg-white hover:border-zinc-200'}`}>
                                            <div className="flex items-center gap-3">
                                                <div className={`w-4 h-4 border-2 rounded flex items-center justify-center ${isSelected ? 'bg-zinc-900 border-zinc-900' : 'border-zinc-200'}`}>
                                                    {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                                                </div>
                                                <div>
                                                    <p className="text-[11px] font-bold text-zinc-900 uppercase">{s.name}</p>
                                                    <p className="text-[8px] text-zinc-400 uppercase tracking-tighter">{s.description}</p>
                                                </div>
                                            </div>
                                            <span className="text-[11px] font-bold text-amber-700">+{Number(s.price).toLocaleString()} ₫</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </Section>

                        <Section title="Special Requests" icon={FileText}>
                            <textarea name="note" value={formData.note} onChange={handleChange} placeholder="Optional: High floor, twin beds..." rows={3} className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl outline-none text-xs focus:border-zinc-900 transition-all" />
                        </Section>

                        <button onClick={handleOpenTerms} className="w-full py-4 bg-zinc-900 text-white font-black uppercase tracking-[0.4em] text-[9px] rounded-xl hover:bg-amber-600 transition-all shadow-lg">
                            Finalize Registry & Secure Stay
                        </button>
                    </div>

                    <div className="lg:col-span-5">
                   <aside className="sticky top-24 space-y-4 text-left">
    <div className="bg-white p-8 border border-stone-100 shadow-2xl rounded-2xl overflow-hidden relative">
        {/* Lớp phủ trang trí font chữ lớn mờ phía sau */}
        <div className="absolute right-[-20px] top-[-10px] select-none pointer-events-none">
            <span className="text-[100px] font-serif font-black opacity-[0.02] italic">Manifest</span>
        </div>
        
        <h3 className="font-serif italic text-2xl mb-8 border-b pb-4 flex items-center gap-3 relative z-10 text-zinc-900">
            <Receipt className="w-6 h-6 text-amber-600" /> Stay Manifest
        </h3>
        
        <div className="space-y-10 relative z-10">
            {/* TẦNG 1: GUEST IDENTITY (THÔNG TIN NGƯỜI ĐẶT) */}
            <div className="space-y-4">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-600 flex items-center gap-2">
                    <User className="w-3.5 h-3.5" /> Registry Identity
                </p>
                <div className="bg-zinc-50/80 p-5 rounded-2xl border border-zinc-100 space-y-4 shadow-inner">
                    <div className="grid grid-cols-1 gap-3">
                        <SidebarDetailItem label="Primary Guest" value={formData.fullName} icon={User} />
                        <SidebarDetailItem label="Document ID" value={formData.citizenId} icon={Fingerprint} />
                        <SidebarDetailItem label="Official Email" value={formData.email} icon={Mail} />
                        <SidebarDetailItem label="Contact Phone" value={formData.phone} icon={Phone} />
                    </div>
                </div>
            </div>

            {/* TẦNG 2: STAY SPECIFICATION (CHI TIẾT LƯU TRÚ) */}
            <div className="space-y-4">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-600 flex items-center gap-2">
                    <Home className="w-3.5 h-3.5" /> Stay Specification
                </p>
                <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2 p-4 bg-white border border-zinc-100 rounded-2xl shadow-sm flex items-center gap-4">
                        <div className="p-2 bg-zinc-900 rounded-lg text-amber-500"><Home className="w-5 h-5" /></div>
                        <div>
                            <p className="text-[8px] font-black text-zinc-400 uppercase leading-none mb-1">Suite Allocation</p>
                            <p className="text-xs font-bold text-zinc-900 uppercase tracking-tight">{roomName}</p>
                        </div>
                    </div>
                    <div className="p-4 bg-white border border-zinc-100 rounded-2xl shadow-sm">
                        <p className="text-[8px] font-black text-zinc-400 uppercase mb-1">Check-in</p>
                        <p className="text-[11px] font-bold text-zinc-900">{formData.checkInDate || '---'}</p>
                    </div>
                    <div className="p-4 bg-white border border-zinc-100 rounded-2xl shadow-sm">
                        <p className="text-[8px] font-black text-zinc-400 uppercase mb-1">Check-out</p>
                        <p className="text-[11px] font-bold text-zinc-900">{formData.checkOutDate || '---'}</p>
                    </div>
                    <div className="p-4 bg-zinc-50/50 border border-zinc-100 rounded-2xl shadow-sm">
                        <p className="text-[8px] font-black text-zinc-400 uppercase mb-1">Duration</p>
                        <p className="text-[11px] font-bold text-zinc-900">{totals.nights} Night(s)</p>
                    </div>
                    <div className="p-4 bg-zinc-50/50 border border-zinc-100 rounded-2xl shadow-sm">
                        <p className="text-[8px] font-black text-zinc-400 uppercase mb-1">Occupancy</p>
                        <p className="text-[11px] font-bold text-zinc-900">{formData.numGuests} Person(s)</p>
                    </div>
                </div>
            </div>

            {/* TẦNG 3: ACCOUNTING PROTOCOL (BẢNG KÊ TÀI CHÍNH) */}
            <div className="space-y-4 pt-6 border-t border-dashed border-zinc-200">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-600 flex items-center gap-2">
                    <Calculator className="w-3.5 h-3.5" /> Accounting Protocol
                </p>
                
                <div className="space-y-4">
                    {/* Liệt kê giá gốc */}
                    <div className="space-y-2.5 px-1">
                        <div className="flex justify-between text-sm items-start">
                            <div className="flex flex-col">
                                <span className="text-zinc-500 font-medium italic">Base Accommodation</span>
                                <span className="text-[9px] text-zinc-400 font-bold uppercase">{totals.nights} Nights × {Number(searchParams.get('price')).toLocaleString()} ₫</span>
                            </div>
                            <span className="font-bold text-zinc-900">{totals.roomTotal.toLocaleString()} ₫</span>
                        </div>
                        
                        {selectedServices.length > 0 && (
                            <div className="space-y-2 pl-4 border-l-2 border-zinc-50">
                                {selectedServices.map(id => {
                                    const s = dbServices.find(item => item.id === id);
                                    return s ? (
                                        <div key={id} className="flex justify-between text-[11px] text-zinc-400 font-medium">
                                            <span>+ {s.name}</span>
                                            <span>{Number(s.price).toLocaleString()} ₫</span>
                                        </div>
                                    ) : null;
                                })}
                            </div>
                        )}
                    </div>

                    {/* DÒNG TẠM TÍNH TRƯỚC GIẢM GIÁ */}
                    <div className="py-3 border-y border-zinc-100 flex justify-between text-[10px] font-black text-zinc-400 uppercase tracking-widest bg-zinc-50/30 px-2">
                        <span>Gross Sub-total</span>
                        <span>{totals.subtotal.toLocaleString()} ₫</span>
                    </div>

                    {/* LOGIC GIẢM GIÁ & SỐ TIỀN THỰC TẾ SAU GIẢM */}
                    {totals.discountAmount > 0 && (
                        <div className="space-y-3">
                            <div className="flex justify-between text-[11px] text-emerald-600 font-bold bg-emerald-50/50 p-4 border-l-4 border-emerald-500 rounded-r-2xl animate-in slide-in-from-right-2">
                                <div className="flex flex-col">
                                    <span className="flex items-center gap-2 text-[10px] uppercase tracking-wider">
                                        <Tag className="w-3.5 h-3.5" /> Strategic Yield Applied
                                    </span>
                                    <span className="text-[9px] font-black opacity-70 uppercase mt-1">
                                        Promo: {promoCode} {appliedPromo?.discountType === 'percentage' ? `(-${appliedPromo.discountValue}%)` : ''}
                                    </span>
                                </div>
                                <span className="text-sm">-{totals.discountAmount.toLocaleString()} ₫</span>
                            </div>

                            {/* --- ĐÂY LÀ DÒNG NET AMOUNT (TIỀN SAU KHI TRỪ DISCOUNT) --- */}
                            <div className="bg-zinc-900 text-white p-5 rounded-2xl shadow-xl border border-white/5 flex justify-between items-center relative overflow-hidden group">
                                <div className="absolute right-[-10px] bottom-[-10px] opacity-10 group-hover:rotate-12 transition-transform duration-700">
                                    <ShieldCheck className="w-16 h-16" />
                                </div>
                                <div className="relative z-10">
                                    <p className="text-[8px] font-black uppercase tracking-[0.3em] text-amber-500 mb-1">Net Base Amount</p>
                                    <p className="text-[10px] text-white/50 italic leading-none">Excluding taxes & fees</p>
                                </div>
                                <div className="text-right relative z-10">
                                    <p className="text-lg font-black tracking-tight">{totals.netBaseAmount.toLocaleString()} ₫</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TÍNH TOÁN THUẾ (13%) DỰA TRÊN NET BASE AMOUNT */}
                    <div className="pt-2 space-y-2 px-1">
                        <div className="flex justify-between text-[10px] text-zinc-400 font-black uppercase tracking-widest">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="w-3.5 h-3.5 opacity-40 text-zinc-900" />
                                <span>VAT & Service Charge (13%)</span>
                            </div>
                            <span className="text-zinc-900">{(totals.vat + totals.serviceCharge).toLocaleString()} ₫</span>
                        </div>
                        <p className="text-[7px] text-zinc-400 italic text-right">
                           *Governmental Tax (8%) & Luxury Service Charge (5%) applied on Net Rate.
                        </p>
                    </div>

                    {/* TỔNG THANH TOÁN (GRAND TOTAL) */}
                    <div className="pt-8 mt-4 border-t-2 border-zinc-900 relative">
                        <div className="flex justify-between items-end">
                            <div className="flex flex-col">
                                <span className="text-[11px] font-black uppercase tracking-[0.5em] text-zinc-400 leading-none">Total Payable</span>
                                <div className="mt-3 flex items-center gap-1.5 py-1 px-2.5 bg-emerald-600 text-white rounded-full w-fit">
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span className="text-[8px] font-black uppercase tracking-widest">Guaranteed Rate</span>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="text-4xl font-serif font-black text-zinc-900 tabular-nums tracking-tighter">
                                    {totals.grandTotal.toLocaleString()}
                                    <span className="text-xs font-sans italic ml-1.5 opacity-30">VND</span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    {/* Footer Security Badges */}
    <div className="flex items-center justify-around p-6 bg-zinc-50/50 rounded-2xl border border-zinc-100/50 opacity-50 grayscale hover:grayscale-0 transition-all duration-1000">
        <Landmark className="w-5 h-5" />
        <ShieldCheck className="w-5 h-5" />
        <Lock className="w-5 h-5" />
        <span className="text-[8px] font-black uppercase tracking-widest">PCI-DSS Compliant</span>
    </div>
</aside>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- SUB-COMPONENTS ---
const PromotionSection = ({ onApply, onRemove }: any) => {
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [applied, setApplied] = useState<any>(null);
    const [error, setError] = useState('');

    const handleCheck = async () => {
        if (!code) return;
        setLoading(true);
        setError('');
        try {
            const result = await api.validatePromotion(code);
            if (result.valid) {
                setApplied(result);
                onApply({ ...result, code });
            }
        } catch (err: any) {
            setError(err.response?.data?.message || "Invalid code.");
            setApplied(null);
            onRemove();
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            {!applied ? (
                <div className="flex gap-2">
                    <input type="text" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="ENTER PROMO CODE" className="flex-1 bg-zinc-50 border border-zinc-200 px-4 py-3 text-xs font-serif focus:border-zinc-900 outline-none uppercase rounded-xl" />
                    <button type="button" onClick={handleCheck} disabled={loading || !code} className="px-6 bg-zinc-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl disabled:opacity-50 h-[44px]">
                        {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : "Apply"}
                    </button>
                </div>
            ) : (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 p-4 rounded-xl animate-in fade-in">
                    <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        <div className="text-left">
                            <p className="text-[10px] font-black text-emerald-900 uppercase leading-none">{code}</p>
                            <p className="text-[9px] text-emerald-600 font-bold mt-1.5">Yield Bonus: {applied.discountValue}{applied.discountType === 'percentage' ? '%' : ' ₫'} OFF</p>
                        </div>
                    </div>
                    <button type="button" onClick={() => { setApplied(null); setCode(''); onRemove(); }} className="text-[9px] font-black uppercase text-rose-400 hover:text-rose-600 italic">Remove</button>
                </div>
            )}
            {error && <p className="text-[9px] font-bold text-rose-500 flex items-center gap-1.5 ml-1"><AlertCircle className="w-3 h-3" /> {error}</p>}
        </div>
    );
};

const Section = ({ title, icon: Icon, children }: any) => (
    <section className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-stone-100">
        <div className="flex items-center gap-3 mb-5">
            <div className="p-1.5 bg-zinc-50 rounded-lg text-zinc-900 shadow-inner"><Icon className="w-4 h-4" /></div>
            <h2 className="text-xs font-black text-zinc-900 uppercase tracking-widest">{title}</h2>
        </div>
        {children}
    </section>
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

const InputField = ({ label, name, value, onChange, error }: any) => (
    <div className="space-y-1.5 text-left">
        <label className="text-[9px] font-bold uppercase text-zinc-400 tracking-widest ml-1">{label}</label>
        <input
            name={name}
            onChange={onChange}
            value={value}
            className={`w-full px-4 py-3 bg-zinc-50 border rounded-xl text-xs font-medium outline-none transition-all 
                ${error ? 'border-red-500 bg-red-50/10' : 'border-zinc-200 focus:border-zinc-900'}`}
        />
        {error && <p className="text-[10px] text-red-500 font-bold mt-1 ml-1 italic">{error}</p>}
    </div>
);

const DateInput = ({ label, name, value, onChange, min }: any) => (
    <div className="space-y-1.5 text-left">
        <label className="text-[9px] font-bold uppercase text-zinc-400 tracking-widest ml-1">{label}</label>
        <input type="date" name={name} value={value} onChange={onChange} min={min} className="w-full p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-bold outline-none uppercase h-[44px]" />
    </div>
);

const ProgressStep = ({ number, label, active }: any) => (
    <div className={`flex items-center gap-2 ${active ? 'opacity-100' : 'opacity-25'}`}>
        <span className={`text-[10px] font-black px-1.5 py-0.5 border-b-2 transition-all ${active ? 'border-amber-500' : 'border-transparent'}`}>{number}</span>
        <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
    </div>
);

const TermsModal = ({ onCancel, onAccept }: any) => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-zinc-950/90 backdrop-blur-md animate-in fade-in">
        <div className="bg-white w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border border-zinc-100 flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="p-8 border-b bg-zinc-50 flex justify-between items-center shrink-0">
                <div className="text-left">
                    <h3 className="text-2xl font-serif italic text-zinc-900">Stay Protocol</h3>
                    <p className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400 mt-1">Guest Agreement & Official Policy</p>
                </div>
                <button onClick={onCancel} className="p-2 hover:bg-zinc-200 rounded-full transition-all group">
                    <XCircle className="w-6 h-6 text-zinc-300 group-hover:text-rose-500" />
                </button>
            </div>

            {/* Scrollable Content Area */}
            <div className="p-10 space-y-8 overflow-y-auto custom-scrollbar text-left">
                
                {/* Policy 1: Booking Time Limit */}
                <div className="space-y-3">
                    <div className="flex items-center gap-3 text-amber-600">
                        <Clock className="w-5 h-5" />
                        <h4 className="text-[11px] font-black uppercase tracking-widest">01. Temporal Validation</h4>
                    </div>
                    <div className="pl-8">
                        <p className="text-xs text-zinc-500 leading-relaxed font-medium">
                            Please finalize your registry within <span className="text-zinc-900 font-black underline decoration-amber-400 underline-offset-4">15 minutes</span>. 
                            Failure to complete the process will result in the automatic release of your suite allocation to ensure global availability.
                        </p>
                    </div>
                </div>

                {/* Policy 2: Check-in/out & Identification */}
                <div className="space-y-3">
                    <div className="flex items-center gap-3 text-zinc-900">
                        <Fingerprint className="w-5 h-5" />
                        <h4 className="text-[11px] font-black uppercase tracking-widest">02. Identity & Schedule</h4>
                    </div>
                    <div className="pl-8 space-y-4">
                        <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 space-y-2">
                            <p className="text-[10px] text-zinc-600 font-semibold uppercase tracking-tight">
                                • Arrival (Check-in): <span className="text-zinc-900 font-bold">14:00 PM</span>
                            </p>
                            <p className="text-[10px] text-zinc-600 font-semibold uppercase tracking-tight">
                                • Departure (Check-out): <span className="text-zinc-900 font-bold">12:00 PM</span>
                            </p>
                            <p className="text-[10px] text-rose-600 font-bold uppercase mt-2">
                                * Original ID or Passport is mandatory for physical registry validation at the Front Desk.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Policy 3: Cancellation & Refunds */}
                <div className="space-y-3">
                    <div className="flex items-center gap-3 text-rose-600">
                        <ShieldCheck className="w-5 h-5" />
                        <h4 className="text-[11px] font-black uppercase tracking-widest">03. Cancellation Protocol</h4>
                    </div>
                    <div className="pl-8">
                        <div className="p-4 bg-rose-50/50 rounded-2xl border border-rose-100 border-dashed">
                            <p className="text-xs text-zinc-600 leading-relaxed font-medium">
                                Cancellations requested at least <span className="text-rose-600 font-bold">24 hours</span> prior to the arrival date are eligible for a <span className="text-rose-600 font-bold">100% full refund</span>. 
                                Late cancellations or No-show cases are <span className="text-rose-600 font-black italic">strictly non-refundable</span>.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer Note */}
                <p className="text-[9px] text-zinc-300 italic pt-4 border-t border-zinc-50 text-center">
                    * By clicking "Agree & Secure Stay", you acknowledge that you have read and accepted all terms listed above.
                </p>
            </div>

            {/* Footer Actions */}
            <div className="p-8 bg-zinc-50 border-t border-zinc-100 flex gap-4 shrink-0">
                <button 
                    onClick={onCancel} 
                    className="px-8 text-[10px] font-black uppercase text-zinc-400 hover:text-zinc-900 transition-colors"
                >
                    Abort Registry
                </button>
                <button 
                    onClick={onAccept} 
                    className="flex-1 py-5 bg-zinc-900 text-white font-black uppercase text-[10px] tracking-[0.3em] rounded-2xl hover:bg-amber-600 shadow-xl shadow-zinc-200 transition-all active:scale-95"
                >
                    Agree & Secure Stay
                </button>
            </div>
        </div>
    </div>
);
const PaymentStep = (props: any) => {
    return (
        <div className="min-h-screen bg-white py-8 px-6 font-sans">
            <div className="max-w-5xl mx-auto">
                <header className="flex justify-between items-center mb-8 border-b pb-6">
                    <div className="text-left">
                        <span className="text-[8px] font-black uppercase tracking-[0.4em] text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 flex items-center gap-2 w-fit mb-2">
                            <Lock className="w-3 h-3" /> Secure Protocol
                        </span>
                        <h1 className="text-3xl font-serif text-zinc-900">Settlement Registry</h1>
                    </div>
                    <div className="bg-white px-4 py-2 rounded-xl shadow-lg border border-zinc-50 flex items-center gap-4">
                        <div className="text-right border-r pr-4">
                            <p className="text-[8px] font-black text-zinc-300 uppercase tracking-widest">Priority Window</p>
                            <p className="text-xl font-mono font-bold text-zinc-900">{Math.floor(props.timeLeft / 60)}:{String(props.timeLeft % 60).padStart(2, '0')}</p>
                        </div>
                        <Clock className="w-6 h-6 text-amber-500 animate-pulse" />
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-7 space-y-4">
                        <div className="bg-white rounded-[2rem] border border-stone-100 shadow-xl overflow-hidden">
                            <div className="flex flex-col md:flex-row">
                                <div className="w-full md:w-5/12 p-8 bg-zinc-50 flex flex-col items-center justify-center border-r">
                                    <div className="bg-white p-3 rounded-[1.5rem] shadow-xl">
                                        <img src="https://sf-static.upanhlaylink.com/img/image_20251219b7cd1935a97bef002cd3faf64e8ebb9b.jpg" alt="QR" className="w-44 h-44 rounded-lg object-cover scale-[1.3]" />
                                    </div>
                                    <p className="mt-6 text-[9px] font-black uppercase tracking-[0.2em]">Scan Banking QR</p>
                                </div>
                                <div className="w-full md:w-7/12 p-10 flex flex-col justify-center space-y-8 text-left">
                                    <div>
                                        <p className="text-[9px] font-black text-zinc-300 uppercase tracking-[0.3em] mb-1">Settlement Total</p>
                                        <p className="text-4xl font-serif font-black text-zinc-900 tracking-tighter">{props.grandTotal.toLocaleString()}<span className="text-sm ml-2 font-sans text-zinc-300 uppercase">Vnd</span></p>
                                    </div>
                                    <div className="p-5 bg-zinc-50 border rounded-2xl flex justify-between items-center shadow-inner">
                                        <div className="flex-1 pr-4">
                                            <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><AlertTriangle className="w-3 h-3 text-red-500" /> Mandatory Memo</p>
                                            <p className="text-lg font-mono font-black text-zinc-900 uppercase break-words">{props.transferContent}</p>
                                        </div>
                                        <button onClick={() => { navigator.clipboard.writeText(props.transferContent); }} className="shrink-0 px-5 py-2 text-[9px] font-black uppercase bg-zinc-900 text-white rounded-lg shadow-md hover:scale-105 transition-all">Copy</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <button onClick={props.onComplete} disabled={props.loading} className="w-full py-6 bg-zinc-900 text-white font-black uppercase tracking-[0.5em] text-[10px] hover:bg-emerald-600 shadow-2xl transition-all rounded-2xl flex items-center justify-center gap-4">
                            {props.loading ? 'Synchronizing...' : <>Finalize Registry <ArrowRight className="w-4 h-4" /></>}
                        </button>
                    </div>

                    <div className="lg:col-span-5">
                        <div className="bg-white rounded-[2rem] border border-stone-100 shadow-xl overflow-hidden">
                            <div className="bg-zinc-50 p-5 border-b font-black text-[9px] uppercase tracking-widest flex items-center gap-2">
                                <ClipboardCheck className="w-4 h-4 text-amber-600" /> Registry Summary
                            </div>
                            <div className="p-6 space-y-6">
                                <div className="space-y-1 bg-zinc-50/50 p-5 rounded-2xl border shadow-inner">
                                    <ManifestRow label="Guest" value={props.formData.fullName} icon={User} />
                                    <ManifestRow label="Duration" value={`${props.nights} Night(s)`} icon={Calendar} />
                                    <ManifestRow label="Suite" value={props.roomName} icon={Home} />
                                </div>
                                <div className="space-y-2 px-1 text-left">
                                    <div className="flex justify-between text-[9px] font-bold uppercase text-zinc-400"><span>Suite Total</span><span className="text-zinc-900">{props.roomTotal.toLocaleString()} ₫</span></div>
                                    {props.discountAmount > 0 && (
                                        <div className="flex justify-between text-[11px] text-emerald-600 font-bold italic border-b pb-2">
                                            <span>- Promotion Applied</span><span>{props.discountAmount.toLocaleString()} ₫</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-[9px] font-bold uppercase text-zinc-400 border-b pb-2"><span>Fees & Taxes (13%)</span><span className="text-zinc-900">{(props.vat + props.serviceCharge).toLocaleString()} ₫</span></div>
                                    <div className="bg-zinc-900 rounded-xl p-6 text-center mt-4">
                                        <p className="text-[8px] font-bold uppercase tracking-[0.4em] text-zinc-500 mb-1">Final Settlement</p>
                                        <p className="text-3xl font-serif text-amber-400 font-bold">{props.grandTotal.toLocaleString()} <span className="text-[10px] font-sans text-white/30 ml-2">VND</span></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SuccessStep = ({ formData, bookingCode, totals, roomName, navigate }: any) => (
    <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center p-4">
        <div className="bg-white max-w-lg w-full p-8 rounded-[2.5rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] text-center border-t-8 border-emerald-500 animate-in zoom-in-95">
            {/* Icon Thành công */}
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <CheckCircle className="w-10 h-10 text-emerald-600" />
            </div>
            
            <h2 className="text-3xl font-serif text-zinc-900 mb-2 font-black uppercase tracking-tight text-left md:text-center">Stay Validated</h2>
            <p className="text-zinc-400 mb-8 text-[11px] leading-relaxed italic px-4 text-left md:text-center">
                Your registry is officially logged into our protocol. A confirmation manifest has been dispatched to <strong>{formData.email}</strong>.
            </p>

            {/* BẢN KÊ CHI TIẾT (STAY MANIFEST - HIỂN THỊ CHI TIẾT NHẤT) */}
            <div className="bg-zinc-50/50 p-8 rounded-[2rem] mb-8 text-left border border-zinc-100 space-y-6 relative overflow-hidden">
                <div className="absolute right-[-20px] top-[-10px] opacity-[0.03] select-none pointer-events-none">
                    <span className="text-7xl font-serif font-black italic">Folio</span>
                </div>

                {/* Mã đăng ký và Trạng thái */}
                <div className="flex justify-between items-center border-b border-dashed border-zinc-200 pb-4">
                    <div>
                        <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest">Registry ID</p>
                        <p className="text-sm font-mono font-black text-zinc-900">{bookingCode}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest">Registry Status</p>
                        <span className="text-[9px] font-black bg-emerald-600 text-white px-3 py-1 rounded-full uppercase">Pending</span>
                    </div>
                </div>

                {/* Thông tin định danh */}
                <div className="grid grid-cols-2 gap-4 py-2">
                    <SuccessDetail label="Primary Guest" value={formData.fullName} />
                    <SuccessDetail label="Suite Type" value={roomName} />
                </div>

                {/* PHẦN TÀI CHÍNH CHI TIẾT (ACCOUNTING BREAKDOWN) */}
                <div className="pt-4 border-t border-zinc-100 space-y-3">
                    {/* 1. Tổng gốc (Phòng + Dịch vụ) */}
                    <div className="flex justify-between text-[10px] font-medium text-zinc-500 italic">
                        <span>Accommodation & Enhancements</span>
                        <span>{totals.subtotal.toLocaleString()} ₫</span>
                    </div>

                    {/* 2. KHUYẾN MÃI (CHỈ HIỆN KHI CÓ GIẢM GIÁ) */}
                    {totals.discountAmount > 0 && (
                        <div className="flex justify-between text-[11px] text-emerald-600 font-bold bg-emerald-50 p-3 rounded-xl border-l-4 border-emerald-500 animate-in slide-in-from-right-4">
                            <span className="flex items-center gap-2 uppercase text-[9px]">
                                <Tag className="w-3.5 h-3.5" /> Yield Bonus Applied
                            </span>
                            <span>-{totals.discountAmount.toLocaleString()} ₫</span>
                        </div>
                    )}

                    {/* 3. NET BASE (SỐ TIỀN THỰC TẾ ĐỂ TÍNH THUẾ) */}
                    <div className="flex justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-widest pt-2">
                        <span>Net Base Amount</span>
                        <span className="text-zinc-900">{totals.netBaseAmount.toLocaleString()} ₫</span>
                    </div>

                    {/* 4. THUẾ PHÍ 13% */}
                    <div className="flex justify-between text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                        <span>VAT & Service Charge (13%)</span>
                        <span className="text-zinc-900">{(totals.vat + totals.serviceCharge).toLocaleString()} ₫</span>
                    </div>
                </div>

                {/* 5. TỔNG CUỐI CÙNG (FINAL SETTLEMENT) */}
                <div className="pt-6 border-t-2 border-zinc-900 flex justify-between items-center relative z-10">
                    <span className="text-[11px] font-black text-zinc-400 uppercase tracking-[0.3em]">Settled Total</span>
                    <span className="text-3xl font-serif font-black text-zinc-900 tabular-nums">
                        {totals.grandTotal.toLocaleString()} <span className="text-xs font-sans opacity-30 italic ml-1">VND</span>
                    </span>
                </div>
            </div>

            {/* Nút quay về */}
            <button 
                onClick={() => navigate('/')} 
                className="w-full py-5 bg-zinc-900 text-white font-black uppercase tracking-[0.5em] text-[10px] rounded-2xl hover:bg-amber-600 transition-all shadow-xl active:scale-95"
            >
                Return to Ruby Home
            </button>
        </div>
    </div>
);

const SuccessDetail = ({ label, value }: { label: string; value: string }) => (
    <div className="flex justify-between items-center">
        <p className="text-[8px] font-black text-zinc-400 uppercase">{label}</p>
        <p className="text-[10px] font-bold text-zinc-800 uppercase">{value}</p>
    </div>
);

const ManifestRow = ({ label, value, icon: Icon }: any) => (
    <div className="flex items-center gap-3 py-2 border-b last:border-0">
        <div className="p-1.5 bg-zinc-50 rounded-md"><Icon className="w-3 h-3 text-zinc-400" /></div>
        <div className="text-left">
            <p className="text-[7px] font-black text-zinc-400 uppercase leading-none mb-1">{label}</p>
            <p className="text-[10px] font-bold text-zinc-800 uppercase leading-none">{value || '---'}</p>
        </div>
    </div>
);
const SidebarDetailItem = ({ label, value, icon: Icon }: any) => (
    <div className="flex items-start gap-3">
        <div className="p-1.5 bg-white rounded-lg border border-zinc-100 shadow-sm mt-0.5">
            <Icon className="w-3 h-3 text-zinc-400" />
        </div>
        <div className="flex-1 min-w-0">
            <p className="text-[7px] font-black text-zinc-400 uppercase leading-none mb-1">{label}</p>
            <p className={`text-[10px] font-bold uppercase truncate ${value ? 'text-zinc-900' : 'text-zinc-300 italic'}`}>
                {value || 'Required Entry...'}
            </p>
        </div>
    </div>
);


const SidebarManifestItem = ({ label, value }: { label: string; value: string }) => (
    <div className="flex justify-between items-start text-left">
        <span className="text-[8px] font-black text-zinc-400 uppercase tracking-tighter w-24 shrink-0">{label}</span>
        <span className={`text-[10px] font-bold uppercase break-words flex-1 text-right ${value ? 'text-zinc-800' : 'text-zinc-300 italic'}`}>
            {value || 'Pending Entry...'}
        </span>
    </div>
);

export default BookingPage;
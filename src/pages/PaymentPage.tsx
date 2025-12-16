// src/pages/PaymentPage.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBookingStore } from '../store/bookingStore';
import { api } from '../api';
import { CheckCircle, CreditCard, Lock, ShieldCheck } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';

const PaymentPage: React.FC = () => {
    const navigate = useNavigate();
    const { currentBooking, clearBooking } = useBookingStore();
    const [loading, setLoading] = useState(false);
    const [method, setMethod] = useState<'card' | 'transfer'>('card');

    useEffect(() => {
        if (!currentBooking) navigate('/');
    }, [currentBooking, navigate]);

    if (!currentBooking) return null;

    const handlePayment = async () => {
        setLoading(true);
        try {
            await api.createPayment({ bookingId: currentBooking.id, paymentMethod: method });
            alert(`Thanh toán thành công! Mã đặt phòng: ${currentBooking.bookingCode}`);
            clearBooking();
            navigate('/');
        } catch (error) {
            alert('Lỗi thanh toán.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900 flex flex-col">
            <Header />
            <main className="flex-grow pt-32 pb-20">
                <div className="max-w-3xl mx-auto px-6">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-100 text-amber-600 mb-6">
                            <Lock className="w-6 h-6" />
                        </div>
                        <h1 className="text-3xl font-serif text-zinc-900 mb-2">Secure Payment</h1>
                        <p className="text-zinc-500 font-light">Complete your reservation securely.</p>
                    </div>

                    <div className="bg-white p-10 shadow-lg border-t-4 border-amber-600">
                        <div className="flex justify-between items-end border-b border-stone-100 pb-8 mb-8">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mb-1">Total Amount</p>
                                <p className="text-4xl font-serif text-zinc-900">{currentBooking.totalPrice.toLocaleString()} <span className="text-sm font-sans text-zinc-400">VND</span></p>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mb-1">Booking Code</p>
                                <p className="text-lg font-bold text-amber-600">{currentBooking.bookingCode}</p>
                            </div>
                        </div>

                        <div className="mb-8">
                            <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Select Payment Method</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={() => setMethod('card')}
                                    className={`p-6 border flex flex-col items-center justify-center transition duration-300 ${method === 'card' ? 'border-amber-600 bg-amber-50 text-amber-800' : 'border-stone-200 hover:border-zinc-400'}`}
                                >
                                    <CreditCard className="w-8 h-8 mb-2 opacity-80" />
                                    <span className="text-xs font-bold uppercase tracking-wider">Credit Card</span>
                                </button>
                                <button
                                    onClick={() => setMethod('transfer')}
                                    className={`p-6 border flex flex-col items-center justify-center transition duration-300 ${method === 'transfer' ? 'border-amber-600 bg-amber-50 text-amber-800' : 'border-stone-200 hover:border-zinc-400'}`}
                                >
                                    <ShieldCheck className="w-8 h-8 mb-2 opacity-80" />
                                    <span className="text-xs font-bold uppercase tracking-wider">Bank Transfer</span>
                                </button>
                            </div>
                        </div>

                        {method === 'card' ? (
                            <div className="space-y-6 animate-fade-in">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Card Number</label>
                                    <input type="text" placeholder="0000 0000 0000 0000" className="w-full pb-2 border-b border-stone-200 focus:border-amber-600 outline-none font-serif text-lg tracking-widest" />
                                </div>
                                <div className="grid grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Expiry Date</label>
                                        <input type="text" placeholder="MM/YY" className="w-full pb-2 border-b border-stone-200 focus:border-amber-600 outline-none font-serif text-lg" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">CVC</label>
                                        <input type="text" placeholder="123" className="w-full pb-2 border-b border-stone-200 focus:border-amber-600 outline-none font-serif text-lg" />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-stone-50 p-6 text-center animate-fade-in">
                                <p className="font-bold text-zinc-900 mb-1">GRANDVIEW HOTEL SAIGON</p>
                                <p className="font-serif text-xl mb-4">1900 1234 5678</p>
                                <p className="text-xs text-zinc-500">Vietcombank - CN Ben Thanh</p>
                                <p className="text-xs text-zinc-500 mt-2">Content: {currentBooking.bookingCode}</p>
                            </div>
                        )}

                        <button
                            onClick={handlePayment} disabled={loading}
                            className="w-full py-4 mt-8 bg-zinc-900 text-white font-bold uppercase tracking-[0.2em] text-xs hover:bg-amber-600 transition"
                        >
                            {loading ? 'Processing...' : `Pay ${currentBooking.totalPrice.toLocaleString()} VND`}
                        </button>

                        <div className="mt-6 flex justify-center items-center space-x-2 text-[10px] text-zinc-400 uppercase tracking-widest">
                            <Lock className="w-3 h-3" />
                            <span>Encrypted Transaction</span>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default PaymentPage;
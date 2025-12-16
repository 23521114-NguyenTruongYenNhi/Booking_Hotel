// src/pages/BookingPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBookingStore } from '../store/bookingStore';
import { api } from '../api';
import Header from '../components/Header';
import Footer from '../components/Footer';

const BookingPage: React.FC = () => {
    const navigate = useNavigate();
    const { selectedRoom, searchParams, setCurrentBooking } = useBookingStore();
    const [customerInfo, setCustomerInfo] = useState({ fullName: '', email: '', phone: '', citizenId: '' });
    const [specialRequests, setSpecialRequests] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!selectedRoom) navigate('/');
    }, [selectedRoom, navigate]);

    if (!selectedRoom) return null;

    // Tính toán ngày và giá
    const start = new Date(searchParams.checkIn || '');
    const end = new Date(searchParams.checkOut || '');
    const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) || 1;
    const totalPrice = (selectedRoom.roomType?.basePrice || 0) * nights;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const bookingData = {
                roomId: selectedRoom.id,
                customer: customerInfo,
                checkInDate: searchParams.checkIn,
                checkOutDate: searchParams.checkOut,
                numGuests: 2,
                totalPrice,
                specialRequests
            };
            const response = await api.createBooking(bookingData);
            setCurrentBooking(response.booking);
            navigate('/payment');
        } catch (error) {
            alert('Đặt phòng thất bại. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900 flex flex-col">
            <Header />
            <main className="flex-grow pt-32 pb-20">
                <div className="max-w-5xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-amber-600 mb-4 block">Reservation</span>
                        <h1 className="text-4xl md:text-5xl font-serif text-zinc-900">Secure Your Stay</h1>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                        {/* --- LEFT: FORM --- */}
                        <div className="md:col-span-2">
                            <form onSubmit={handleSubmit} className="bg-white p-10 shadow-sm border border-stone-100">
                                <h3 className="text-xl font-serif mb-8 pb-4 border-b border-stone-100">Guest Information</h3>

                                <div className="space-y-8">
                                    <div className="group">
                                        <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mb-2 group-focus-within:text-amber-600 transition">Full Name</label>
                                        <input required type="text" className="w-full pb-2 border-b border-stone-200 focus:border-amber-600 outline-none font-serif text-lg bg-transparent transition"
                                            value={customerInfo.fullName} onChange={e => setCustomerInfo({ ...customerInfo, fullName: e.target.value })} placeholder="e.g. Nguyen Van A" />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="group">
                                            <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mb-2 group-focus-within:text-amber-600 transition">Phone Number</label>
                                            <input required type="tel" className="w-full pb-2 border-b border-stone-200 focus:border-amber-600 outline-none font-serif text-lg bg-transparent transition"
                                                value={customerInfo.phone} onChange={e => setCustomerInfo({ ...customerInfo, phone: e.target.value })} />
                                        </div>
                                        <div className="group">
                                            <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mb-2 group-focus-within:text-amber-600 transition">Email Address</label>
                                            <input required type="email" className="w-full pb-2 border-b border-stone-200 focus:border-amber-600 outline-none font-serif text-lg bg-transparent transition"
                                                value={customerInfo.email} onChange={e => setCustomerInfo({ ...customerInfo, email: e.target.value })} />
                                        </div>
                                    </div>
                                    <div className="group">
                                        <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mb-2 group-focus-within:text-amber-600 transition">Citizen ID / Passport</label>
                                        <input required type="text" className="w-full pb-2 border-b border-stone-200 focus:border-amber-600 outline-none font-serif text-lg bg-transparent transition"
                                            value={customerInfo.citizenId} onChange={e => setCustomerInfo({ ...customerInfo, citizenId: e.target.value })} />
                                    </div>
                                    <div className="group">
                                        <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 mb-2 group-focus-within:text-amber-600 transition">Special Requests</label>
                                        <textarea className="w-full pb-2 border-b border-stone-200 focus:border-amber-600 outline-none font-serif text-base bg-transparent transition resize-none h-20"
                                            value={specialRequests} onChange={e => setSpecialRequests(e.target.value)} placeholder="Any specific preferences..." />
                                    </div>
                                </div>
                            </form>
                        </div>

                        {/* --- RIGHT: SUMMARY --- */}
                        <div className="md:col-span-1">
                            <div className="bg-zinc-900 text-white p-8 sticky top-28">
                                <h3 className="text-xl font-serif mb-6 text-amber-50">Booking Summary</h3>

                                <div className="space-y-6 text-sm font-light">
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1">Room</p>
                                        <p className="text-lg font-serif">{selectedRoom.roomType?.name}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1">Check In</p>
                                            <p>{searchParams.checkIn}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1">Check Out</p>
                                            <p>{searchParams.checkOut}</p>
                                        </div>
                                    </div>
                                    <div className="pt-6 border-t border-white/10">
                                        <div className="flex justify-between mb-2">
                                            <span>Price per night</span>
                                            <span>{selectedRoom.roomType?.basePrice.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between mb-2">
                                            <span>Nights</span>
                                            <span>x {nights}</span>
                                        </div>
                                        <div className="flex justify-between items-center pt-4 mt-4 border-t border-white/20 text-xl font-serif text-amber-400">
                                            <span>Total</span>
                                            <span>{totalPrice.toLocaleString()} VND</span>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={handleSubmit} disabled={loading}
                                    className="w-full py-4 mt-8 bg-white text-zinc-900 font-bold uppercase tracking-[0.2em] text-xs hover:bg-amber-500 hover:text-white transition"
                                >
                                    {loading ? 'Processing...' : 'Confirm Booking'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default BookingPage;
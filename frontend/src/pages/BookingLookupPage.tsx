// src/pages/BookingLookupPage.tsx
import React, { useState } from 'react';
import { api } from '../api';
import { Search, Calendar, XCircle, FileText, Phone } from 'lucide-react';
import { Booking } from '../types';
import Header from '../components/Header';
import Footer from '../components/Footer';

const BookingLookupPage: React.FC = () => {
    const [searchValue, setSearchValue] = useState('');
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setBookings([]);
        try {
            const data = await api.lookupBooking({ bookingCode: searchValue });
            setBookings(data.bookings);
            if (data.bookings.length === 0) setError('No booking found with this code.');
        } catch (error) { setError('Search failed.'); } finally { setLoading(false); }
    };

    const handleCancel = async (booking: Booking) => {
        if (!confirm('Are you sure you want to cancel?')) return;
        await api.cancelBooking(booking.id);
        alert('Booking cancelled.');
        handleSearch({ preventDefault: () => { } } as any);
    };

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900 flex flex-col">
            <Header />
            <main className="flex-grow pt-32 pb-20">
                <div className="max-w-2xl mx-auto px-6">
                    <div className="text-center mb-12">
                        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-amber-600 mb-4 block">Manage Booking</span>
                        <h1 className="text-3xl md:text-4xl font-serif text-zinc-900">Find Your Reservation</h1>
                    </div>

                    <div className="bg-white p-8 shadow-md mb-12">
                        <form onSubmit={handleSearch} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">Booking Code</label>
                                <div className="flex items-center border-b border-stone-200 focus-within:border-amber-600 transition">
                                    <FileText className="w-5 h-5 text-zinc-400" />
                                    <input
                                        type="text"
                                        className="w-full p-3 outline-none font-serif text-xl uppercase tracking-widest placeholder-zinc-300"
                                        placeholder="BK2025..."
                                        value={searchValue}
                                        onChange={(e) => setSearchValue(e.target.value)}
                                    />
                                </div>
                            </div>
                            <button disabled={loading} className="w-full py-4 bg-zinc-900 text-white font-bold uppercase tracking-[0.2em] text-xs hover:bg-amber-600 transition">
                                {loading ? 'Searching...' : 'Check Status'}
                            </button>
                        </form>
                        {error && <p className="text-red-500 text-xs mt-4 text-center font-bold uppercase tracking-wider">{error}</p>}
                    </div>

                    <div className="space-y-6">
                        {bookings.map((booking) => (
                            <div key={booking.id} className="bg-white border border-stone-100 p-8 shadow-sm hover:shadow-md transition">
                                <div className="flex justify-between items-start mb-6 border-b border-stone-100 pb-4">
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Code</p>
                                        <p className="text-xl font-bold text-amber-600 font-serif">{booking.bookingCode}</p>
                                    </div>
                                    <span className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest border ${booking.status === 'confirmed' ? 'border-green-200 text-green-700 bg-green-50' :
                                            booking.status === 'cancelled' ? 'border-red-200 text-red-700 bg-red-50' :
                                                'border-yellow-200 text-yellow-700 bg-yellow-50'
                                        }`}>
                                        {booking.status}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-6 mb-6">
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1">Check In</p>
                                        <p className="font-serif">{booking.checkInDate}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1">Check Out</p>
                                        <p className="font-serif">{booking.checkOutDate}</p>
                                    </div>
                                </div>

                                {booking.status !== 'cancelled' && (
                                    <button
                                        onClick={() => handleCancel(booking)}
                                        className="text-red-500 text-[10px] font-bold uppercase tracking-widest hover:text-red-700 transition flex items-center"
                                    >
                                        <XCircle className="w-3 h-3 mr-2" /> Cancel Booking
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default BookingLookupPage;
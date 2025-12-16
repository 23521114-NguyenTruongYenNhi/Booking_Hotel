import React, { useState } from 'react';
import { Search, Filter, MoreHorizontal, Plus, User, Calendar, CreditCard, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';

const ReservationsPage: React.FC = () => {
    // Mock Data
    const [reservations] = useState([
        { id: 'BK001', guest: 'Nguyen Van A', phone: '0901234567', room: '401', type: 'Deluxe', checkIn: '2025-12-20', checkOut: '2025-12-25', status: 'Confirmed', payment: 'Paid', price: '5,000,000' },
        { id: 'BK002', guest: 'Tran Thi B', phone: '0909888777', room: '302', type: 'Suite', checkIn: '2025-12-21', checkOut: '2025-12-23', status: 'Pending', payment: 'Unpaid', price: '3,200,000' },
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form States
    const [newBooking, setNewBooking] = useState({ guestName: '', phone: '', idCard: '', roomType: 'Deluxe', checkIn: '', checkOut: '', paymentStatus: 'Paid' });

    const handleCreateBooking = (e: React.FormEvent) => {
        e.preventDefault();
        alert("Walk-in booking created successfully!");
        setIsModalOpen(false);
    };

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900">
            <div className="bg-white border-b border-stone-200 px-8 py-4 flex justify-between items-center sticky top-0 z-40">
                <div className="flex items-center gap-4">
                    <Link to="/staff"><BrandLogo variant="dark" size="sm" /></Link>
                    <div className="h-6 w-px bg-stone-200"></div>
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Reservations</span>
                </div>
                <Link to="/staff" className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-900 flex items-center">
                    <ArrowLeft className="w-3 h-3 mr-2" /> Back to Dashboard
                </Link>
            </div>

            <main className="max-w-7xl mx-auto px-6 py-12">
                <div className="flex justify-between items-end mb-10">
                    <div>
                        <h1 className="text-3xl font-serif text-zinc-900 mb-2">Guest Reservations</h1>
                        <p className="text-zinc-500 font-light text-sm">Manage online bookings and walk-in guests.</p>
                    </div>
                    <button onClick={() => setIsModalOpen(true)} className="px-6 py-3 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-amber-700 transition shadow-lg flex items-center">
                        <Plus className="w-4 h-4 mr-2" /> New Walk-in Booking
                    </button>
                </div>

                <div className="bg-white border border-stone-100 shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-stone-50 border-b border-stone-200">
                            <tr>
                                <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-400">ID</th>
                                <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-400">Guest Info</th>
                                <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-400">Room Details</th>
                                <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-400">Schedule</th>
                                <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-400">Status</th>
                                <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-400 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                            {reservations.map((item) => (
                                <tr key={item.id} className="hover:bg-amber-50/30 transition group">
                                    <td className="px-6 py-4 font-mono text-xs text-zinc-500">{item.id}</td>
                                    <td className="px-6 py-4">
                                        <p className="font-serif font-medium text-zinc-900">{item.guest}</p>
                                        <p className="text-[10px] text-zinc-400">{item.phone}</p>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-zinc-600">
                                        <span className="font-bold">{item.room}</span> <span className="text-zinc-400 text-xs uppercase tracking-wider ml-1">{item.type}</span>
                                    </td>
                                    <td className="px-6 py-4 text-xs text-zinc-500">{item.checkIn} <span className="text-zinc-300 mx-1">➝</span> {item.checkOut}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col gap-1">
                                            <span className="inline-flex w-fit items-center px-2 py-0.5 border text-[9px] font-bold uppercase tracking-wider border-green-200 text-green-700 bg-green-50">{item.status}</span>
                                            <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-400">{item.payment}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="text-zinc-400 hover:text-amber-600 transition p-1"><MoreHorizontal className="w-4 h-4" /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </main>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-zinc-900/60 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-2xl shadow-2xl relative animate-fade-in border-t-4 border-amber-600">
                        <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-900 transition">X</button>
                        <div className="p-10">
                            <h2 className="text-2xl font-serif text-zinc-900 mb-1">Create Walk-in Reservation</h2>
                            <p className="text-zinc-500 text-xs font-light mb-8">Enter guest details for on-site booking.</p>
                            <form onSubmit={handleCreateBooking} className="space-y-8">
                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-4 flex items-center"><User className="w-4 h-4 mr-2" /> Guest Information</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="md:col-span-2 space-y-1">
                                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Full Name</label>
                                            <input required className="w-full pb-2 border-b border-stone-200 outline-none font-serif text-lg" value={newBooking.guestName} onChange={e => setNewBooking({ ...newBooking, guestName: e.target.value })} placeholder="e.g. Mr. John Doe" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Phone</label>
                                            <input required className="w-full pb-2 border-b border-stone-200 outline-none font-serif" value={newBooking.phone} onChange={e => setNewBooking({ ...newBooking, phone: e.target.value })} />
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-4 flex items-center"><Calendar className="w-4 h-4 mr-2" /> Stay Details</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="space-y-1">
                                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Type</label>
                                            <select className="w-full pb-2 border-b border-stone-200 outline-none font-serif bg-transparent" value={newBooking.roomType} onChange={e => setNewBooking({ ...newBooking, roomType: e.target.value })}>
                                                <option value="Deluxe">Deluxe</option><option value="Suite">Suite</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1"><label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Check In</label><input type="date" className="w-full pb-2 border-b border-stone-200 outline-none font-serif" value={newBooking.checkIn} onChange={e => setNewBooking({ ...newBooking, checkIn: e.target.value })} /></div>
                                        <div className="space-y-1"><label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Check Out</label><input type="date" className="w-full pb-2 border-b border-stone-200 outline-none font-serif" value={newBooking.checkOut} onChange={e => setNewBooking({ ...newBooking, checkOut: e.target.value })} /></div>
                                    </div>
                                </div>
                                <div className="pt-6 border-t border-stone-100 flex gap-4">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 border border-zinc-200 text-zinc-500 font-bold uppercase tracking-widest text-xs hover:bg-stone-50">Cancel</button>
                                    <button type="submit" className="flex-1 py-4 bg-zinc-900 text-white font-bold uppercase tracking-widest text-xs hover:bg-amber-700 shadow-lg">Confirm Booking</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReservationsPage;
// src/pages/ServicesPage.tsx
import React, { useState } from 'react';
import { Bell, CheckCircle, Clock, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';

const ServicesPage: React.FC = () => {
    // English Mock Data
    const [requests, setRequests] = useState([
        { id: 1, room: '401', request: 'Extra Towels & Mineral Water', time: '10:30', status: 'pending' },
        { id: 2, room: '502', request: 'Housekeeping Required', time: '11:15', status: 'pending' },
        { id: 3, room: 'VIP', request: 'Dinner Reservation (Rooftop)', time: '09:00', status: 'done' },
        { id: 4, room: '305', request: 'Late Check-out Request', time: '08:45', status: 'done' },
    ]);

    const markDone = (id: number) => {
        setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'done' } : r));
    };

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900">
            <div className="bg-white border-b border-stone-200 px-8 py-4 flex justify-between items-center sticky top-0 z-40">
                <div className="flex items-center gap-4">
                    <Link to="/staff"><BrandLogo variant="dark" size="sm" /></Link>
                    <div className="h-6 w-px bg-stone-200"></div>
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Concierge</span>
                </div>
                <Link to="/staff" className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-900 flex items-center">
                    <ArrowLeft className="w-3 h-3 mr-2" /> Dashboard
                </Link>
            </div>

            <main className="max-w-4xl mx-auto px-6 py-12">
                <div className="mb-10">
                    <h1 className="text-3xl font-serif text-zinc-900 mb-2">Guest Requests</h1>
                    <p className="text-zinc-500 font-light text-sm">Track and fulfill concierge tasks.</p>
                </div>

                <div className="space-y-4">
                    {requests.map(req => (
                        <div key={req.id} className={`bg-white p-6 border-l-4 shadow-sm flex justify-between items-center transition ${req.status === 'pending' ? 'border-amber-600' : 'border-green-600 opacity-60'}`}>
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-full ${req.status === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-green-50 text-green-700'}`}>
                                    {req.status === 'pending' ? <Bell className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                                </div>
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <span className="font-serif text-xl font-bold">Room {req.room}</span>
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 flex items-center">
                                            <Clock className="w-3 h-3 mr-1" /> {req.time}
                                        </span>
                                    </div>
                                    <p className="text-zinc-600 text-sm font-light">{req.request}</p>
                                </div>
                            </div>
                            {req.status === 'pending' && (
                                <button onClick={() => markDone(req.id)} className="px-6 py-2 border border-zinc-200 text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-900 hover:text-white transition">
                                    Mark Resolved
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
};

export default ServicesPage;
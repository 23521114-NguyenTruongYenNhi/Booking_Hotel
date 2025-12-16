// src/pages/RoomsManagementPage.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';

const RoomsManagementPage: React.FC = () => {
    // Mock rooms
    const rooms = Array.from({ length: 12 }, (_, i) => ({
        id: `10${i + 1}`,
        number: `10${i + 1}`,
        status: i % 4 === 0 ? 'Occupied' : i % 3 === 0 ? 'Needs Cleaning' : 'Available',
        type: i % 2 === 0 ? 'Deluxe' : 'Suite'
    }));

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900">
            <div className="bg-white border-b border-stone-200 px-8 py-4 flex justify-between items-center sticky top-0 z-40">
                <div className="flex items-center gap-4">
                    <Link to="/staff"><BrandLogo variant="dark" size="sm" /></Link>
                    <div className="h-6 w-px bg-stone-200"></div>
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Room Map</span>
                </div>
                <Link to="/staff" className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-900">Back to Dashboard</Link>
            </div>

            <main className="max-w-7xl mx-auto px-6 py-12">
                <div className="mb-10">
                    <h1 className="text-3xl font-serif text-zinc-900 mb-2">Room Status</h1>
                    <div className="flex gap-6 mt-4">
                        <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-zinc-500"><span className="w-3 h-3 bg-white border border-stone-300"></span> Available</div>
                        <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-zinc-500"><span className="w-3 h-3 bg-zinc-900"></span> Occupied</div>
                        <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-zinc-500"><span className="w-3 h-3 bg-amber-500"></span> Needs Cleaning</div>
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {rooms.map((room) => (
                        <div
                            key={room.id}
                            className={`p-6 border transition cursor-pointer hover:shadow-md flex flex-col items-center justify-center aspect-square ${room.status === 'Occupied' ? 'bg-zinc-900 text-white border-zinc-900' :
                                    room.status === 'Needs Cleaning' ? 'bg-amber-500 text-white border-amber-500' :
                                        'bg-white text-zinc-900 border-stone-200 hover:border-amber-400'
                                }`}
                        >
                            <span className="text-2xl font-serif mb-1">{room.number}</span>
                            <span className={`text-[9px] uppercase tracking-widest ${room.status === 'Available' ? 'text-zinc-400' : 'text-white/70'}`}>
                                {room.type}
                            </span>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
};

export default RoomsManagementPage;
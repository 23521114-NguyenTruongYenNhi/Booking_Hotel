// src/pages/ManagerDashboard.tsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { DollarSign, Users, Calendar, TrendingUp, Hotel, BedDouble, ClipboardList, Tag, LogOut } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

const ManagerDashboard: React.FC = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();

    // Mock Data (English)
    const revenueData = [
        { name: 'Mon', revenue: 4000000, bookings: 4 },
        { name: 'Tue', revenue: 3000000, bookings: 3 },
        { name: 'Wed', revenue: 2000000, bookings: 2 },
        { name: 'Thu', revenue: 2780000, bookings: 3 },
        { name: 'Fri', revenue: 1890000, bookings: 2 },
        { name: 'Sat', revenue: 6390000, bookings: 8 },
        { name: 'Sun', revenue: 5490000, bookings: 6 },
    ];

    const stats = [
        { title: 'Total Revenue', value: '145.2M', icon: DollarSign },
        { title: 'New Bookings', value: '84', icon: Calendar },
        { title: 'Occupancy Rate', value: '78%', icon: Hotel },
        { title: 'New Guests', value: '32', icon: Users },
    ];

    const MenuItem = ({ to, icon: Icon, label }: any) => (
        <Link to={to} className="flex flex-col items-center justify-center p-6 bg-white border border-stone-100 shadow-sm hover:shadow-md hover:border-amber-200 transition group">
            <Icon className="w-6 h-6 text-zinc-400 group-hover:text-amber-600 mb-3 transition" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 group-hover:text-zinc-900">{label}</span>
        </Link>
    );

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900">
            {/* --- HEADER --- */}
            <header className="bg-zinc-900 text-white px-8 py-4 flex justify-between items-center sticky top-0 z-50 shadow-md">
                <div className="flex items-center gap-4">
                    <BrandLogo variant="light" size="sm" />
                    <div className="h-8 w-px bg-zinc-700"></div>
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400">Executive Portal</span>
                </div>
                <div className="flex items-center gap-6">
                    <div className="text-right hidden sm:block">
                        <p className="text-xs font-bold uppercase tracking-wide text-white">{user?.fullName}</p>
                    </div>
                    <button onClick={() => { logout(); navigate('/'); }} className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition flex items-center">
                        <LogOut className="w-4 h-4 mr-2" /> Exit
                    </button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-12">
                <div className="mb-12">
                    <h1 className="text-3xl font-serif text-zinc-900 mb-2">Dashboard Overview</h1>
                    <p className="text-zinc-500 font-light text-sm">Real-time insights and management tools.</p>
                </div>

                {/* --- STATS --- */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                    {stats.map((stat, idx) => (
                        <div key={idx} className="bg-white p-6 border-t-4 border-amber-600 shadow-sm">
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">{stat.title}</span>
                                <stat.icon className="w-4 h-4 text-zinc-300" />
                            </div>
                            <h3 className="text-3xl font-serif text-zinc-900">{stat.value}</h3>
                        </div>
                    ))}
                </div>

                {/* --- QUICK ACTIONS --- */}
                <div className="mb-12">
                    <h2 className="text-lg font-serif mb-6 border-b border-stone-200 pb-4">Management Console</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        <MenuItem to="/staff/reservations" icon={ClipboardList} label="Bookings" />
                        <MenuItem to="/staff/rooms" icon={BedDouble} label="Room Map" />
                        <MenuItem to="/manager/staff" icon={Users} label="HR / Staff" />
                        <MenuItem to="/manager/reports" icon={TrendingUp} label="Analytics" />
                        <MenuItem to="/manager/pricing" icon={DollarSign} label="Pricing" />
                        <MenuItem to="/manager/promotions" icon={Tag} label="Campaigns" />
                    </div>
                </div>

                {/* --- CHARTS --- */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white p-8 shadow-sm border border-stone-100">
                        <h3 className="text-lg font-serif mb-6">Weekly Revenue</h3>
                        <div className="h-64 text-xs font-sans">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={revenueData}>
                                    <XAxis dataKey="name" tickLine={false} axisLine={false} />
                                    <Tooltip cursor={{ fill: '#f5f5f4' }} contentStyle={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                    <Bar dataKey="revenue" fill="#18181b" barSize={30} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="bg-white p-8 shadow-sm border border-stone-100">
                        <h3 className="text-lg font-serif mb-6">Occupancy Trend</h3>
                        <div className="h-64 text-xs font-sans">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={revenueData}>
                                    <XAxis dataKey="name" tickLine={false} axisLine={false} />
                                    <Tooltip contentStyle={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                    <Line type="monotone" dataKey="bookings" stroke="#d97706" strokeWidth={2} dot={{ r: 4, fill: '#d97706' }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ManagerDashboard;
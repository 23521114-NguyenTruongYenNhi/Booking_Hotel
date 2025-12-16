// src/pages/ReportsPage.tsx
import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Download, Calendar, TrendingUp, DollarSign, Hotel, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';

const ReportsPage: React.FC = () => {
    const [dateRange, setDateRange] = useState('month');
    const revenueData = [
        { name: '1', revenue: 15000000 }, { name: '5', revenue: 22000000 },
        { name: '10', revenue: 18000000 }, { name: '15', revenue: 35000000 },
        { name: '20', revenue: 28000000 }, { name: '25', revenue: 42000000 },
    ];
    const roomTypeData = [
        { name: 'Suite', value: 25 }, { name: 'Deluxe', value: 40 },
        { name: 'Standard', value: 35 },
    ];
    const COLORS = ['#18181b', '#d97706', '#a1a1aa']; // Zinc-900, Amber-600, Zinc-400

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900">
            <div className="bg-white border-b border-stone-200 px-8 py-4 flex justify-between items-center sticky top-0 z-40">
                <div className="flex items-center gap-4">
                    <Link to="/manager"><BrandLogo variant="dark" size="sm" /></Link>
                    <div className="h-6 w-px bg-stone-200"></div>
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Analytics</span>
                </div>
                <Link to="/manager" className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-900 flex items-center">
                    <ArrowLeft className="w-3 h-3 mr-2" /> Dashboard
                </Link>
            </div>

            <main className="max-w-7xl mx-auto px-6 py-12">
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <h1 className="text-3xl font-serif text-zinc-900 mb-2">Performance</h1>
                        <p className="text-zinc-500 font-light text-sm">Phân tích hiệu suất kinh doanh và doanh thu.</p>
                    </div>
                    <div className="flex gap-4">
                        <select className="px-4 py-2 bg-white border border-stone-200 text-xs font-bold uppercase tracking-wider outline-none cursor-pointer" value={dateRange} onChange={e => setDateRange(e.target.value)}>
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                            <option value="year">This Year</option>
                        </select>
                        <button className="flex items-center px-6 py-2 bg-white border border-stone-200 text-[10px] font-bold uppercase tracking-widest hover:border-zinc-900 transition">
                            <Download className="w-4 h-4 mr-2" /> Export
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                    {[
                        { title: 'Total Revenue', value: '1.2B', icon: DollarSign },
                        { title: 'ADR', value: '1,150k', icon: TrendingUp },
                        { title: 'Occupancy', value: '78.5%', icon: Hotel },
                        { title: 'RevPAR', value: '902k', icon: Calendar },
                    ].map((item, idx) => (
                        <div key={idx} className="bg-white p-6 border-t-2 border-zinc-900 shadow-sm">
                            <div className="flex justify-between mb-4">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">{item.title}</span>
                                <item.icon className="w-4 h-4 text-amber-600" />
                            </div>
                            <h3 className="text-3xl font-serif text-zinc-900">{item.value}</h3>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 bg-white p-8 shadow-sm border border-stone-100">
                        <h3 className="text-lg font-serif mb-8">Revenue Trend</h3>
                        <div className="h-80 text-[10px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={revenueData}>
                                    <defs>
                                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#d97706" stopOpacity={0.1} />
                                            <stop offset="95%" stopColor="#d97706" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="name" tickLine={false} axisLine={false} />
                                    <YAxis tickLine={false} axisLine={false} tickFormatter={val => `${val / 1000000}M`} />
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                                    <Tooltip contentStyle={{ border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                    <Area type="monotone" dataKey="revenue" stroke="#d97706" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-white p-8 shadow-sm border border-stone-100">
                        <h3 className="text-lg font-serif mb-8">Room Share</h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={roomTypeData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                        {roomTypeData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip />
                                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ReportsPage;
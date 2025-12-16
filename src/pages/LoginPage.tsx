// src/pages/LoginPage.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { api } from '../api';
import { Mail, Lock, ArrowLeft, ChevronRight } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.login(formData.email, formData.password);
            login(response.token, response.user);
            if (response.user.role === 'manager') navigate('/manager');
            else navigate('/staff');
        } catch (error: any) {
            setError('Invalid credentials. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-zinc-900">
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
                <img
                    src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=80"
                    alt="Luxury Hotel Lobby"
                    className="w-full h-full object-cover opacity-20 grayscale"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/80 to-transparent" />
            </div>

            {/* Login Card */}
            <div className="relative z-10 w-full max-w-md bg-white shadow-2xl overflow-hidden animate-fade-in border-t-4 border-amber-700">
                <div className="p-10 md:p-12">
                    {/* Header */}
                    <div className="flex flex-col items-center justify-center mb-10">
                        <div className="mb-4 transform scale-100">
                            <BrandLogo variant="dark" size="md" />
                        </div>
                        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.3em]">
                            Staff & Executive Portal
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Access Email</label>
                            <div className="relative group">
                                <Mail className="absolute left-0 bottom-3 h-5 w-5 text-zinc-300 group-focus-within:text-amber-700 transition" />
                                <input
                                    required
                                    type="email"
                                    className="block w-full pl-8 pb-2 border-b border-zinc-200 text-zinc-900 placeholder-zinc-300 focus:outline-none focus:border-amber-700 transition font-serif text-lg bg-transparent"
                                    placeholder="name@grandview.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-0 bottom-3 h-5 w-5 text-zinc-300 group-focus-within:text-amber-700 transition" />
                                <input
                                    required
                                    type="password"
                                    className="block w-full pl-8 pb-2 border-b border-zinc-200 text-zinc-900 placeholder-zinc-300 focus:outline-none focus:border-amber-700 transition font-serif text-lg bg-transparent"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 bg-red-50 border-l-2 border-red-500 text-red-700 text-xs italic">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex justify-center py-4 border border-transparent text-xs font-bold text-white bg-zinc-900 hover:bg-amber-700 transition duration-300 uppercase tracking-widest disabled:opacity-50"
                        >
                            {loading ? 'Authenticating...' : 'Secure Login'}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <button
                            onClick={() => navigate('/')}
                            className="inline-flex items-center text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-amber-700 transition group"
                        >
                            <ArrowLeft className="w-3 h-3 mr-1 group-hover:-translate-x-1 transition" />
                            Return to Homepage
                        </button>
                    </div>
                </div>

                {/* Demo Credentials */}
                <div className="bg-stone-50 px-8 py-6 border-t border-stone-100">
                    <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-4 text-center">
                        Demo Accounts (Click to fill)
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white p-3 border border-stone-200 cursor-pointer hover:border-amber-500 transition group relative"
                            onClick={() => setFormData({ email: 'manager@hotel.com', password: '123' })}>
                            <p className="font-bold text-zinc-900 text-xs uppercase tracking-wide">Manager</p>
                            <p className="text-[9px] text-zinc-400 mt-1">Full Access</p>
                            <ChevronRight className="w-3 h-3 text-zinc-300 absolute right-2 top-1/2 -translate-y-1/2 group-hover:text-amber-500 transition" />
                        </div>
                        <div className="bg-white p-3 border border-stone-200 cursor-pointer hover:border-amber-500 transition group relative"
                            onClick={() => setFormData({ email: 'staff1@hotel.com', password: '123' })}>
                            <p className="font-bold text-zinc-900 text-xs uppercase tracking-wide">Staff</p>
                            <p className="text-[9px] text-zinc-400 mt-1">Front Desk</p>
                            <ChevronRight className="w-3 h-3 text-zinc-300 absolute right-2 top-1/2 -translate-y-1/2 group-hover:text-amber-500 transition" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
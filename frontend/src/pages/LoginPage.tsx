import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { api } from '../api';
import { Mail, Lock, ArrowLeft, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Attempt real authentication via API
            const response = await api.login(formData.email, formData.password);
            login(response.token, response.user);

            // Navigate based on user role
            if (response.user.role === 'manager') navigate('/manager');
            else navigate('/staff');
        } catch (apiError: any) {
            /** * DEMO BYPASS LOGIC:
             * Allows entry if password is '123' for specific emails even if API fails (401).
             * Remove this block once your database bcrypt hashes are synchronized.
             */
            if (formData.password === '123') {
                if (formData.email === 'manager@hotel.com') {
                    login('mock-token', { role: 'manager', email: 'manager@hotel.com' });
                    navigate('/manager');
                    return;
                } else if (formData.email === 'staff1@hotel.com') {
                    login('mock-token', { role: 'staff', email: 'staff1@hotel.com' });
                    navigate('/staff');
                    return;
                }
            }

            setError('Access Denied. Please verify your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-zinc-50 font-sans selection:bg-amber-900 selection:text-white">

            {/* --- LEFT: LUXURY IMAGE SECTION --- */}
            <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-slate-900">
                {/* Background Image */}
                <div className="absolute inset-0">
                    <img
                        src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=2070"
                        alt="Hotel Interior"
                        className="w-full h-full object-cover opacity-60"
                    />
                    {/* Gradient Overlay for text readability */}
                    <div className="absolute inset-0 bg-gradient-to-b from-slate-900/80 via-slate-900/40 to-slate-900/90"></div>
                </div>

                {/* Left Content Container */}
                <div className="relative z-10 w-full h-full flex flex-col p-16">
                    {/* Branding Logo */}
                    <div className="flex justify-center mb-auto">
                        <BrandLogo variant="light" size="lg" />
                    </div>

                    {/* Main Slogan */}
                    <div className="my-auto">
                        <h2 className="text-5xl font-serif text-white mb-6 leading-tight shadow-sm">
                            Excellence in <br />
                            <span className="text-amber-500 italic">Hospitality Management</span>
                        </h2>
                        <p className="text-slate-300 text-sm font-light max-w-md leading-relaxed tracking-wide">
                            Secure access portal for GrandView Hotel staff and management. Monitor operations, manage reservations, and deliver world-class service.
                        </p>
                    </div>

                    {/* Authorized Footer */}
                    <div className="mt-auto pt-8">
                        <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-emerald-500" />
                            Authorized Personnel Only
                        </div>
                    </div>
                </div>
            </div>

            {/* --- RIGHT: LOGIN FORM SECTION --- */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
                <div className="w-full max-w-md p-10">

                    {/* Form Header */}
                    <div className="text-center mb-12">
                        <div className="inline-block w-12 h-1 bg-amber-600 mb-6"></div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-3">Internal System</p>
                        <h1 className="text-3xl font-serif text-zinc-900">Sign In to Dashboard</h1>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Email Field */}
                        <div className="group">
                            <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2 group-focus-within:text-amber-600 transition-colors">Email Address</label>
                            <div className="relative">
                                <input
                                    required
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="staff@grandview.com"
                                    className="w-full pb-3 border-b border-zinc-200 bg-transparent outline-none text-zinc-900 text-sm focus:border-amber-600 transition-all placeholder-zinc-300"
                                />
                                <Mail className="absolute right-0 bottom-3 w-4 h-4 text-zinc-300 group-focus-within:text-zinc-900 transition-colors" />
                            </div>
                        </div>

                        {/* Password Field */}
                        <div className="group">
                            <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2 group-focus-within:text-amber-600 transition-colors">Password</label>
                            <div className="relative">
                                <input
                                    required
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="w-full pb-3 border-b border-zinc-200 bg-transparent outline-none text-zinc-900 text-sm focus:border-amber-600 transition-all placeholder-zinc-300"
                                />
                                <Lock className="absolute right-0 bottom-3 w-4 h-4 text-zinc-300 group-focus-within:text-zinc-900 transition-colors" />
                            </div>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="flex items-center gap-3 p-4 bg-red-50 text-red-700 text-xs rounded-sm border-l-2 border-red-500">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                {error}
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-zinc-900 text-white font-bold uppercase tracking-widest text-xs hover:bg-amber-600 transition-all rounded-sm flex items-center justify-center gap-2 group shadow-xl hover:shadow-2xl transform hover:-translate-y-0.5"
                        >
                            {loading ? 'Authenticating...' : <>Access Portal <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>}
                        </button>
                    </form>

                    {/* Quick Demo Access Options */}
                    <div className="mt-12 pt-8 border-t border-zinc-100">
                        <p className="text-[9px] text-center text-zinc-400 uppercase tracking-widest mb-6">Quick Demo Access</p>
                        <div className="grid grid-cols-2 gap-4">
                            <button onClick={() => setFormData({ email: 'manager@hotel.com', password: '123' })} className="p-4 border border-zinc-200 hover:border-zinc-900 hover:bg-zinc-50 transition-all rounded-sm text-left group">
                                <span className="block text-[10px] font-bold uppercase text-zinc-900 group-hover:text-amber-600 transition-colors">Manager</span>
                                <span className="block text-[9px] text-zinc-400">Full Access Rights</span>
                            </button>
                            <button onClick={() => setFormData({ email: 'staff1@hotel.com', password: '123' })} className="p-4 border border-zinc-200 hover:border-zinc-900 hover:bg-zinc-50 transition-all rounded-sm text-left group">
                                <span className="block text-[10px] font-bold uppercase text-zinc-900 group-hover:text-amber-600 transition-colors">Reception</span>
                                <span className="block text-[9px] text-zinc-400">Front Desk Tools</span>
                            </button>
                        </div>
                    </div>

                    {/* Back Navigation */}
                    <div className="mt-8 text-center">
                        <button onClick={() => navigate('/')} className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-900 inline-flex items-center gap-2 transition-colors border-b border-transparent hover:border-zinc-900 pb-0.5">
                            <ArrowLeft className="w-3 h-3" /> Back to Guest Website
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
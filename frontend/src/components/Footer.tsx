import React from 'react';
import { Mail, Phone, MapPin, Facebook, Instagram, Linkedin, ArrowRight } from 'lucide-react';

const Footer: React.FC = () => {
    return (
        <footer className="bg-slate-900 text-gray-400 pt-16 border-t border-slate-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
                <div className="bg-slate-800 rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="text-center md:text-left">
                        <h3 className="text-2xl font-serif text-white mb-2">Join our Newsletter</h3>
                        <p className="text-sm text-gray-400">Receive exclusive offers and the latest news from GrandView.</p>
                    </div>
                    <div className="flex w-full md:w-auto bg-slate-900 p-1.5 rounded-lg border border-slate-700 focus-within:border-amber-500 transition">
                        <input
                            type="email"
                            placeholder="Your email address"
                            className="bg-transparent px-4 py-2 text-white outline-none w-full md:w-64 text-sm placeholder-gray-500"
                        />
                        <button className="bg-amber-600 text-white px-6 py-2 rounded font-bold text-xs uppercase tracking-wider hover:bg-amber-700 transition">
                            Subscribe
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-12">
                <div className="space-y-6">
                    <div>
                        <h2 className="text-2xl font-serif font-bold text-white tracking-wider">GRANDVIEW</h2>
                        <p className="text-[10px] uppercase tracking-[0.3em] text-amber-500">Hotel & Resort</p>
                    </div>
                    <p className="text-sm leading-relaxed text-gray-400">
                        An icon of timeless luxury. We provide world-class service and unforgettable experiences in the heart of the city.
                    </p>
                    <div className="flex items-center space-x-4">
                        <a href="#" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-amber-600 hover:text-white transition"><Facebook className="w-4 h-4" /></a>
                        <a href="#" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-amber-600 hover:text-white transition"><Instagram className="w-4 h-4" /></a>
                        <a href="#" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-amber-600 hover:text-white transition"><Linkedin className="w-4 h-4" /></a>
                    </div>
                </div>

                <div>
                    <h3 className="text-white font-bold uppercase tracking-widest text-xs mb-6 relative inline-block after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-8 after:h-0.5 after:bg-amber-600">
                        About Us
                    </h3>
                    <ul className="space-y-4 text-sm">
                        <li><a href="#" className="hover:text-amber-500 transition flex items-center"><ArrowRight className="w-3 h-3 mr-2 text-slate-600" /> Our Story</a></li>
                        <li><a href="#" className="hover:text-amber-500 transition flex items-center"><ArrowRight className="w-3 h-3 mr-2 text-slate-600" /> Careers</a></li>
                        <li><a href="#" className="hover:text-amber-500 transition flex items-center"><ArrowRight className="w-3 h-3 mr-2 text-slate-600" /> News & Events</a></li>
                        <li><a href="#" className="hover:text-amber-500 transition flex items-center"><ArrowRight className="w-3 h-3 mr-2 text-slate-600" /> Gallery</a></li>
                    </ul>
                </div>

                <div>
                    <h3 className="text-white font-bold uppercase tracking-widest text-xs mb-6 relative inline-block after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-8 after:h-0.5 after:bg-amber-600">
                        Services
                    </h3>
                    <ul className="space-y-4 text-sm">
                        <li><a href="#" className="hover:text-amber-500 transition">Fine Dining</a></li>
                        <li><a href="#" className="hover:text-amber-500 transition">Spa & Wellness</a></li>
                        <li><a href="#" className="hover:text-amber-500 transition">Meetings & Events</a></li>
                        <li><a href="#" className="hover:text-amber-500 transition">Infinity Pool</a></li>
                        <li><a href="#" className="hover:text-amber-500 transition">Airport Transfer</a></li>
                    </ul>
                </div>

                <div>
                    <h3 className="text-white font-bold uppercase tracking-widest text-xs mb-6 relative inline-block after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-8 after:h-0.5 after:bg-amber-600">
                        Contact
                    </h3>
                    <ul className="space-y-6 text-sm">
                        <li className="flex items-start">
                            <MapPin className="w-5 h-5 text-amber-600 mr-3 mt-0.5 shrink-0" />
                            <span className="text-gray-400">123 Le Loi Blvd, District 1, <br />Ho Chi Minh City, Vietnam</span>
                        </li>
                        <li className="flex items-center">
                            <Phone className="w-5 h-5 text-amber-600 mr-3 shrink-0" />
                            <span className="text-white font-medium">+84 28 3939 6868</span>
                        </li>
                        <li className="flex items-center">
                            <Mail className="w-5 h-5 text-amber-600 mr-3 shrink-0" />
                            <a href="mailto:info@grandview.com" className="hover:text-white transition">info@grandview.com</a>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="bg-black py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center text-xs text-gray-600">
                    <p>© 2025 GrandView Hotel. All Rights Reserved.</p>
                    <div className="flex space-x-6 mt-2 md:mt-0">
                        <a href="#" className="hover:text-gray-400">Privacy Policy</a>
                        <a href="#" className="hover:text-gray-400">Terms of Use</a>
                        <a href="#" className="hover:text-gray-400">Sitemap</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
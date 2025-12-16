import React, { useState } from 'react';
import { Search, Plus, Trash2, Mail, Phone, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';

interface Staff { id: string; fullName: string; email: string; phone: string; role: 'staff' | 'manager'; status: 'active' | 'inactive'; }

const StaffManagementPage: React.FC = () => {
    const [staffList, setStaffList] = useState<Staff[]>([
        { id: '1', fullName: 'Nguyen Quan Ly', email: 'manager@hotel.com', phone: '0909000111', role: 'manager', status: 'active' },
        { id: '2', fullName: 'Tran Le Tan', email: 'staff1@hotel.com', phone: '0909000222', role: 'staff', status: 'active' },
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newStaff, setNewStaff] = useState({ fullName: '', email: '', phone: '', role: 'staff' });

    const handleAddStaff = (e: React.FormEvent) => {
        e.preventDefault();
        const staff: Staff = { ...newStaff, id: Date.now().toString(), status: 'active' } as Staff;
        setStaffList([...staffList, staff]);
        setIsModalOpen(false);
    };

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900">
            <div className="bg-white border-b border-stone-200 px-8 py-4 flex justify-between items-center sticky top-0 z-40">
                <div className="flex items-center gap-4">
                    <Link to="/manager"><BrandLogo variant="dark" size="sm" /></Link>
                    <div className="h-6 w-px bg-stone-200"></div>
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Human Resources</span>
                </div>
                <Link to="/manager" className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-900 flex items-center">
                    <ArrowLeft className="w-3 h-3 mr-2" /> Dashboard
                </Link>
            </div>

            <main className="max-w-7xl mx-auto px-6 py-12">
                <div className="flex justify-between items-end mb-10">
                    <div>
                        <h1 className="text-3xl font-serif text-zinc-900 mb-2">Staff Directory</h1>
                        <p className="text-zinc-500 font-light text-sm">Manage employee accounts and access.</p>
                    </div>
                    <button onClick={() => setIsModalOpen(true)} className="flex items-center px-6 py-3 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-amber-700 transition">
                        <Plus className="w-4 h-4 mr-2" /> Add Employee
                    </button>
                </div>

                <div className="bg-white border border-stone-100 shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-stone-50 border-b border-stone-200">
                            <tr>
                                <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-400">Name</th>
                                <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-400">Contact</th>
                                <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-400">Role</th>
                                <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-400">Status</th>
                                <th className="px-6 py-4 text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-400 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                            {staffList.map((staff) => (
                                <tr key={staff.id} className="hover:bg-stone-50 transition">
                                    <td className="px-6 py-4 flex items-center gap-3">
                                        <div className="w-8 h-8 bg-zinc-100 rounded-full flex items-center justify-center font-serif font-bold text-zinc-500">{staff.fullName.charAt(0)}</div>
                                        <span className="font-medium text-sm">{staff.fullName}</span>
                                    </td>
                                    <td className="px-6 py-4 text-xs text-zinc-500">
                                        <div className="flex items-center mb-1"><Mail className="w-3 h-3 mr-2" /> {staff.email}</div>
                                        <div className="flex items-center"><Phone className="w-3 h-3 mr-2" /> {staff.phone}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide border ${staff.role === 'manager' ? 'bg-purple-50 text-purple-700 border-purple-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                                            {staff.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-[10px] font-bold text-green-600 uppercase tracking-wider">Active</span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="text-zinc-300 hover:text-red-500 transition"><Trash2 className="w-4 h-4" /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 backdrop-blur-sm">
                        <div className="bg-white p-8 w-full max-w-md border-t-4 border-amber-600 shadow-2xl">
                            <h2 className="text-2xl font-serif mb-6">New Employee</h2>
                            <form onSubmit={handleAddStaff} className="space-y-4">
                                <input required type="text" placeholder="Full Name" className="w-full pb-2 border-b border-stone-200 outline-none font-serif" value={newStaff.fullName} onChange={e => setNewStaff({ ...newStaff, fullName: e.target.value })} />
                                <input required type="email" placeholder="Email" className="w-full pb-2 border-b border-stone-200 outline-none font-serif" value={newStaff.email} onChange={e => setNewStaff({ ...newStaff, email: e.target.value })} />
                                <input required type="tel" placeholder="Phone" className="w-full pb-2 border-b border-stone-200 outline-none font-serif" value={newStaff.phone} onChange={e => setNewStaff({ ...newStaff, phone: e.target.value })} />
                                <select className="w-full pb-2 border-b border-stone-200 outline-none font-serif bg-transparent" value={newStaff.role} onChange={e => setNewStaff({ ...newStaff, role: e.target.value })}>
                                    <option value="staff">Staff</option>
                                    <option value="manager">Manager</option>
                                </select>
                                <div className="flex gap-4 mt-6">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 border border-stone-200 text-xs font-bold uppercase tracking-widest hover:bg-stone-50">Cancel</button>
                                    <button type="submit" className="flex-1 py-3 bg-zinc-900 text-white text-xs font-bold uppercase tracking-widest hover:bg-amber-700">Add Staff</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default StaffManagementPage;
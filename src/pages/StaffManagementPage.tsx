import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, Edit, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { api } from '../api';

const StaffManagementPage: React.FC = () => {
    const [staffList, setStaffList] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ id: '', fullName: '', email: '', phone: '', role: 'staff' });
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => { loadStaff(); }, []);
    const loadStaff = async () => { try { const data = await api.getAllStaff(); setStaffList(Array.isArray(data) ? data : []); } catch (e) {} };

    const filteredStaff = staffList.filter(s => s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || s.email.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (isEditing) await api.updateStaff(formData.id, formData);
            else await api.createStaff({ ...formData, password: '123' });
            setIsModalOpen(false); loadStaff(); alert("Success!");
        } catch (error) { alert("Failed."); }
    };

    const handleDelete = async (id: string) => { if (confirm("Delete this staff?")) { await api.deleteStaff(id); loadStaff(); } };

    return (
        <div className="min-h-screen bg-stone-50 font-sans text-zinc-900">
            <div className="bg-white border-b border-stone-200 px-8 py-4 flex justify-between items-center sticky top-0 z-40">
                <div className="flex items-center gap-4"><Link to="/manager"><BrandLogo variant="dark" size="sm" /></Link><div className="h-6 w-px bg-stone-200"></div><span className="text-xs font-bold uppercase tracking-widest text-zinc-400">HR Management</span></div>
                <Link to="/manager" className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-900 flex items-center"><ArrowLeft className="w-3 h-3 mr-2" /> Dashboard</Link>
            </div>
            <main className="max-w-6xl mx-auto px-6 py-12">
                <div className="flex justify-between items-end mb-8">
                    <h1 className="text-3xl font-serif text-zinc-900">Staff Directory</h1>
                    <button onClick={() => { setFormData({ id: '', fullName: '', email: '', phone: '', role: 'staff' }); setIsEditing(false); setIsModalOpen(true); }} className="flex items-center px-6 py-3 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-amber-700"><Plus className="w-4 h-4 mr-2" /> Add Employee</button>
                </div>
                <div className="bg-white p-4 border border-stone-200 mb-6 flex items-center shadow-sm"><Search className="w-5 h-5 text-zinc-400 mr-3" /><input type="text" placeholder="Search..." className="w-full outline-none font-serif text-lg" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div>
                <div className="bg-white border border-stone-100 shadow-sm overflow-hidden">
                    {filteredStaff.map((staff) => (
                        <div key={staff.id} className="p-6 flex items-center justify-between border-b border-stone-50 hover:bg-stone-50 transition last:border-0">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-zinc-100 rounded-full flex items-center justify-center font-bold text-zinc-400">{staff.fullName.charAt(0)}</div>
                                <div><h3 className="font-bold text-zinc-900">{staff.fullName}</h3><p className="text-xs text-zinc-500">{staff.email} • {staff.phone}</p></div>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className={`px-2 py-1 text-[9px] font-bold uppercase border ${staff.role === 'manager' ? 'bg-purple-50 text-purple-700' : 'bg-blue-50 text-blue-700'}`}>{staff.role}</span>
                                <div className="flex gap-2">
                                    <button onClick={() => { setFormData({ ...staff }); setIsEditing(true); setIsModalOpen(true); }} className="p-2 text-zinc-400 hover:text-amber-600"><Edit className="w-4 h-4" /></button>
                                    <button onClick={() => handleDelete(staff.id)} className="p-2 text-zinc-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </main>
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 backdrop-blur-sm">
                    <div className="bg-white p-8 w-full max-w-md shadow-2xl border-t-4 border-amber-600">
                        <h2 className="text-2xl font-serif mb-6">{isEditing ? 'Update Staff' : 'New Staff'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <input required placeholder="Full Name" className="w-full pb-2 border-b outline-none font-serif" value={formData.fullName} onChange={e => setFormData({ ...formData, fullName: e.target.value })} />
                            <input required placeholder="Email" className="w-full pb-2 border-b outline-none font-serif" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} disabled={isEditing} />
                            <input required placeholder="Phone" className="w-full pb-2 border-b outline-none font-serif" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                            <select className="w-full pb-2 border-b outline-none bg-transparent" value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}><option value="staff">Staff</option><option value="manager">Manager</option></select>
                            <div className="flex gap-4 pt-4"><button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 border text-xs font-bold uppercase">Cancel</button><button type="submit" className="flex-1 py-3 bg-zinc-900 text-white text-xs font-bold uppercase hover:bg-amber-700">Save</button></div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
export default StaffManagementPage;
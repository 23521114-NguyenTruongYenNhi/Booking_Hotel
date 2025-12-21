import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Plus, Trash2, Edit, ArrowLeft, RefreshCcw, 
    ChevronLeft, ChevronRight, Calendar as CalendarIcon, UserCheck, Clock, Send 
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import BrandLogo from '../components/BrandLogo';
import { api } from '../api';

const WorkSchedulePage: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    
    // --- States Dữ liệu ---
    const [schedules, setSchedules] = useState<any[]>([]);
    const [staffList, setStaffList] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    
    // --- Điều hướng Lịch ---
    const [currentWeekStart, setCurrentWeekStart] = useState(new Date());
    
    // --- States Modal & Form ---
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({ id: '', staffName: '', date: '', shift: 'Morning (06:00 - 14:00)' });
    
    // --- States Autocomplete ---
    const [suggestions, setSuggestions] = useState<any[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const suggestionRef = useRef<HTMLDivElement>(null);

    // 1. Tính toán 7 ngày trong tuần (Bắt đầu từ Thứ 2)
    const weekDays = useMemo(() => {
        const start = new Date(currentWeekStart);
        const day = start.getDay();
        const diff = start.getDate() - day + (day === 0 ? -6 : 1); 
        const monday = new Date(start.setDate(diff));
        
        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date(monday);
            d.setDate(monday.getDate() + i);
            return d;
        });
    }, [currentWeekStart]);

    const shiftTypes = [
        { label: 'MORNING', time: '06:00 - 14:00' },
        { label: 'AFTERNOON', time: '14:00 - 22:00' },
        { label: 'NIGHT', time: '22:00 - 06:00' }
    ];

    useEffect(() => { 
        loadData();
        const handleClickOutside = (event: MouseEvent) => {
            if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [schedData, staffData] = await Promise.all([
                api.getSchedule(),
                api.getAllStaff()
            ]);
            setSchedules(Array.isArray(schedData) ? schedData : []);
            setStaffList(Array.isArray(staffData) ? staffData : []);
        } catch (e) { 
            console.error("Fetch error:", e); 
        } finally { 
            setLoading(false); 
        }
    };

    // 2. Logic tìm kiếm ca trực khớp với ô lịch (Fix lệch màu & timezone)
    const getAssignment = (date: Date, shiftLabel: string) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${d}`;
        
        const shiftTimes: Record<string, string> = {
            'MORNING': '06:00 - 14:00',
            'AFTERNOON': '14:00 - 22:00',
            'NIGHT': '22:00 - 06:00'
        };
        return schedules.find(s => s.date === dateStr && s.shift === shiftTimes[shiftLabel]);
    };

    // 3. Xử lý Gửi lịch làm việc (Dispatch)
    const handleDispatch = async () => {
        if (schedules.length === 0) return alert("Registry is empty.");
        setSending(true);
        try {
            await api.sendWeeklySchedule({
                weekStart: weekDays[0].toISOString().split('T')[0],
                schedules: schedules
            });
            alert("Weekly Roster has been dispatched to all personnel.");
        } catch (error) {
            alert("Dispatch failed. Verify email service configuration.");
        } finally {
            setSending(false);
        }
    };

    const handleNameChange = (val: string) => {
    setFormData({ ...formData, staffName: val });
    
    if (val.trim().length > 0) {
        // Lọc danh sách nhân viên dựa trên tên (không phân biệt hoa thường)
        const filtered = staffList.filter(staff => 
            staff.fullName.toLowerCase().includes(val.toLowerCase())
        );
        setSuggestions(filtered);
        setShowSuggestions(true);
    } else {
        // Hiện toàn bộ danh sách nếu ô nhập trống để quản lý dễ chọn
        setSuggestions(staffList);
        setShowSuggestions(true);
    }
};

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.assignSchedule(formData); 
            setIsModalOpen(false);
            loadData();
        } catch (error) { alert("Authorization failed."); }
    };

    const handleDelete = async (id: string) => {
        if (confirm("Xóa ca làm việc này khỏi hệ thống?")) {
            await api.deleteSchedule(id);
            loadData();
        }
    };

    return (
        <div className="min-h-screen bg-[#FDFDFD] font-sans text-slate-900 no-scrollbar overflow-x-hidden text-left">
            {/* === EXECUTIVE HEADER === */}
            <header className="bg-zinc-950 text-white px-10 py-5 flex justify-between items-center sticky top-0 z-50 shadow-xl">
                <div className="flex items-center gap-8">
                    <BrandLogo variant="light" size="sm" />
                    <div className="hidden md:block h-6 w-px bg-white/10"></div>
                    <div className="flex flex-col">
                        <p className="text-[12px] font-black uppercase tracking-[0.4em] text-white leading-none">Management</p>
                        <p className="text-[9px] text-zinc-500 font-bold mt-2 uppercase tracking-widest italic opacity-60">Logistics Suite</p>
                    </div>
                </div>
                <button onClick={() => navigate('/manager')} className="p-2 hover:bg-white/10 transition-all rounded-full border border-white/5">
                    <ArrowLeft className="w-4 h-4" />
                </button>
            </header>

            <main className="max-w-[1550px] mx-auto px-10 py-16 animate-in fade-in duration-700">
                {/* CALENDAR NAVIGATION & ACTIONS */}
                <div className="flex justify-between items-end mb-10 pb-6 border-b border-slate-100">
                    <div>
                        <h1 className="text-3xl font-serif italic text-slate-900 tracking-tight leading-none">Work Schedule</h1>
                        <div className="flex items-center gap-5 mt-4">
                            <div className="flex bg-white p-1 rounded-sm border border-slate-200 shadow-sm">
                                <button onClick={() => { const d = new Date(currentWeekStart); d.setDate(d.getDate() - 7); setCurrentWeekStart(d); }} className="p-1.5 hover:bg-sky-50 transition-all text-slate-400 hover:text-sky-600"><ChevronLeft className="w-4 h-4" /></button>
                                <button onClick={() => { const d = new Date(currentWeekStart); d.setDate(d.getDate() + 7); setCurrentWeekStart(d); }} className="p-1.5 hover:bg-sky-50 transition-all text-slate-400 hover:text-sky-600"><ChevronRight className="w-4 h-4" /></button>
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 flex items-center gap-3">
                                <CalendarIcon className="w-3.5 h-3.5" /> 
                                {weekDays[0].toLocaleDateString('en-GB')} — {weekDays[6].toLocaleDateString('en-GB')}
                            </span>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button 
                            onClick={handleDispatch}
                            disabled={sending}
                            className="flex items-center px-6 py-3 border border-sky-600 text-sky-600 text-[9px] font-black uppercase tracking-[0.3em] hover:bg-sky-600 hover:text-white transition-all shadow-sm disabled:opacity-50"
                        >
                            {sending ? <RefreshCcw className="w-3.5 h-3.5 mr-2 animate-spin" /> : <Send className="w-3.5 h-3.5 mr-2" />}
                            Dispatch Roster
                        </button>
                        <button 
                            onClick={() => { setFormData({ id: '', staffName: '', date: '', shift: 'Morning (06:00 - 14:00)' }); setIsEditing(false); setIsModalOpen(true); }}
                            className="flex items-center px-6 py-3 bg-sky-600 text-white text-[9px] font-black uppercase tracking-[0.3em] hover:bg-sky-700 transition-all shadow-lg active:scale-95"
                        >
                            <Plus className="w-3.5 h-3.5 mr-2" /> Assign Shift
                        </button>
                    </div>
                </div>

                {/* WEEKLY GRID (SOFT BLUE THEME) */}
                <div className="bg-white border border-slate-200 shadow-2xl rounded-sm overflow-hidden">
                    <div className="grid grid-cols-8 divide-x divide-slate-200 border-b border-slate-200 bg-slate-50/50">
                        <div className="p-6 flex items-center justify-center bg-slate-100/50">
                            <span className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-400">Timeline</span>
                        </div>
                        {weekDays.map((day, idx) => (
                            <div key={idx} className={`p-6 text-center ${day.toDateString() === new Date().toDateString() ? 'bg-sky-500/5' : ''}`}>
                                <p className="text-[9px] font-black uppercase tracking-[0.4em] text-slate-400 mb-1">{day.toLocaleDateString('en-US', { weekday: 'short' })}</p>
                                <p className="text-2xl font-serif italic text-slate-900 leading-none">{day.getDate()}</p>
                            </div>
                        ))}
                    </div>

                    {shiftTypes.map((shift, sIdx) => (
                        <div key={sIdx} className="grid grid-cols-8 divide-x divide-slate-100 border-b border-slate-100 last:border-0">
                            <div className="bg-slate-50/20 p-6 flex flex-col justify-center text-left border-r-2 border-slate-100">
                                <span className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-800 leading-tight">{shift.label}</span>
                                <div className="flex items-center gap-2 mt-2 text-sky-600">
                                    <Clock className="w-3 h-3" />
                                    <span className="text-[9px] font-mono font-bold">{shift.time}</span>
                                </div>
                            </div>
                            
                            {weekDays.map((day, dIdx) => {
                                const assignment = getAssignment(day, shift.label);
                                return (
                                    <div key={dIdx} className="min-h-[150px] p-2 relative group/cell hover:bg-slate-50 transition-all duration-500">
                                        {assignment ? (
                                            <div 
                                                className="h-full w-full bg-sky-50 border-l-[4px] border-sky-500 p-4 text-left flex flex-col justify-between shadow-sm hover:shadow-xl transition-all cursor-pointer animate-in fade-in zoom-in-95"
                                                onClick={() => { setFormData({ id: assignment.id, staffName: assignment.staffName, date: assignment.date, shift: assignment.shift }); setIsEditing(true); setIsModalOpen(true); }}
                                            >
                                                <div className="flex justify-between items-start">
                                                    <div className="p-1.5 bg-sky-100/50 rounded-sm">
                                                        <UserCheck className="w-3.5 h-3.5 text-sky-600" />
                                                    </div>
                                                    <button onClick={(e) => { e.stopPropagation(); handleDelete(assignment.id); }} className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-rose-500 transition-all">
                                                        <Trash2 className="w-3 h-3" />
                                                    </button>
                                                </div>
                                                <div className="mt-4">
                                                    <p className="text-[11px] font-black text-sky-950 uppercase tracking-tight leading-snug break-words">
                                                        {assignment.staffName}
                                                    </p>
                                                    <p className="text-[7px] text-sky-400 font-bold uppercase mt-1.5 tracking-[0.3em] opacity-80">Confirmed</p>
                                                </div>
                                            </div>
                                        ) : (
                                            <button 
                                                onClick={() => { 
                                                    const dateStr = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
                                                    setFormData({ ...formData, date: dateStr, shift: `${shift.label.charAt(0) + shift.label.slice(1).toLowerCase()} (${shift.time})` }); 
                                                    setIsModalOpen(true); 
                                                }}
                                                className="w-full h-full border border-dashed border-slate-100 opacity-0 group-hover/cell:opacity-100 transition-all flex items-center justify-center hover:bg-sky-50/40"
                                            >
                                                <Plus className="w-5 h-5 text-sky-100" />
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>
            </main>

            {/* ASSIGN MODAL (EXECUTIVE STYLE) */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4">
                    <div className="bg-white w-full max-w-lg shadow-2xl border-t-[6px] border-sky-600 p-10">
                        <h2 className="text-3xl font-serif italic mb-8 text-left text-slate-900">{isEditing ? 'Modify Protocol' : 'New Assignment'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-6 text-left">
                            <div className="space-y-2 relative" ref={suggestionRef}>
    <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Personnel Selection</label>
    
    <div className="relative group">
        <input 
            required 
            autoComplete="off" 
            className="w-full py-4 pl-0 border-b-2 border-slate-100 outline-none font-serif text-xl focus:border-sky-600 transition-all placeholder:text-slate-200" 
            placeholder="Search or Select Staff..." 
            value={formData.staffName} 
            onChange={e => handleNameChange(e.target.value)} 
            onFocus={() => {
                if (formData.staffName === '') setSuggestions(staffList);
                setShowSuggestions(true);
            }} 
        />
        <ChevronRight className={`absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 transition-transform ${showSuggestions ? 'rotate-90' : ''}`} />
    </div>

    {/* DROPDOWN GỢI Ý - PHONG CÁCH LOGISTICS SUITE */}
    {showSuggestions && (
        <div className="absolute z-[100] left-0 right-0 top-full bg-white shadow-[0_20px_50px_rgba(0,0,0,0.2)] border border-slate-100 mt-1 max-h-64 overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-top-2">
            {suggestions.length > 0 ? (
                suggestions.map((staff) => (
                    <button 
                        key={staff.id} 
                        type="button" 
                        onClick={() => { 
                            setFormData({ ...formData, staffName: staff.fullName }); 
                            setShowSuggestions(false); 
                        }} 
                        className="w-full text-left px-6 py-4 flex items-center justify-between hover:bg-sky-50 border-b border-slate-50 last:border-0 group/item transition-colors"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400 group-hover/item:bg-sky-600 group-hover/item:text-white transition-all">
                                {staff.fullName.charAt(0)}
                            </div>
                            <div>
                                <p className="text-[11px] font-black uppercase tracking-widest text-slate-700 group-hover/item:text-sky-900">{staff.fullName}</p>
                                <p className="text-[8px] text-slate-400 font-bold uppercase tracking-tighter">{staff.role || 'Staff'}</p>
                            </div>
                        </div>
                        <Plus className="w-3 h-3 text-slate-200 group-hover/item:text-sky-500" />
                    </button>
                ))
            ) : (
                <div className="p-10 text-center">
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest italic">No personnel matches found</p>
                </div>
            )}
        </div>
    )}
</div>
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Assignment Date</label>
                                    <input required type="date" className="w-full py-3 border-b border-slate-100 outline-none font-serif text-lg focus:border-sky-600" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Duty Protocol</label>
                                    <select className="w-full py-3 border-b border-slate-100 outline-none bg-transparent font-serif text-lg focus:border-sky-600" value={formData.shift} onChange={e => setFormData({...formData, shift: e.target.value})}>
                                        {shiftTypes.map(st => <option key={st.label} value={`${st.label.charAt(0) + st.label.slice(1).toLowerCase()} (${st.time})`}>{st.label}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="flex gap-6 pt-10">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 border border-zinc-200 text-[10px] font-black uppercase tracking-[0.4em] hover:bg-slate-50 transition-all">Cancel</button>
                                <button type="submit" className="flex-1 py-4 bg-zinc-950 text-white text-[10px] font-black uppercase tracking-[0.4em] hover:bg-sky-600 shadow-2xl transition-all">Authorize Shift</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WorkSchedulePage;
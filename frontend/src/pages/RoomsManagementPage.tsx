import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

import { 
    LayoutDashboard, Calendar, BedDouble, Bell, AlertTriangle, 
    RefreshCcw, User, BookmarkCheck, Map, Layers, 
    CheckCircle2, Sparkles, Hammer, DoorOpen, Activity, CheckCircle
} from 'lucide-react';
import { api } from '../api';
import BrandLogo from '../components/BrandLogo';
import { useAuthStore } from '../store/authStore';

const RoomsManagementPage: React.FC = () => {
    const navigate = useNavigate();
    const { logout, user } = useAuthStore();
    const [rooms, setRooms] = useState<any[]>([]);
    const [reservations, setReservations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        setLoading(true);
        try {
            const [roomsRes, reservationsRes] = await Promise.all([
                api.getAllRooms(), 
                api.getReservations()
            ]);
            let roomData = Array.isArray(roomsRes) ? roomsRes : (roomsRes?.rooms || []);
            roomData.sort((a: any, b: any) => 
                String(a.roomNumber).localeCompare(String(b.roomNumber), undefined, { numeric: true })
            );
            setRooms(roomData);
            setReservations(reservationsRes?.bookings || reservationsRes?.reservations || (Array.isArray(reservationsRes) ? reservationsRes : []));
        } catch (err) { 
            console.error("Critical Sync Error:", err); 
        } finally { 
            setLoading(false); 
        }
    };

    useEffect(() => { loadData(); }, []);

    // --- NEW: PROTOCOL TO RELEASE ROOM (CLEANING/MAINTENANCE -> AVAILABLE) ---
const handleReleaseRoom = async (roomId: string, roomNumber: string) => {
    // Confirmation dialog for the staff member
    if (!window.confirm(`Verify that Room ${roomNumber} has completed cleaning/repair protocols and is ready for arrival?`)) return;
    
    try {
        // Calls the updateRoomStatus API endpoint
        // Transitioning status to 'available' as defined in RoomStatus enum
        await api.updateRoomStatus(roomId, 'available'); 
        
        // Reload the manifest to reflect changes on the map
        loadData(); 
        
        alert(`PROTOCOL COMPLETE: Room ${roomNumber} status is now AVAILABLE.`);
    } catch (error) {
        console.error("Operational Error:", error);
        alert("CRITICAL ERROR: Failed to update room status protocol.");
    }
};
   const getRoomLiveStatus = (room: any) => {
    // 1. Ưu tiên các trạng thái kỹ thuật (Bảo trì/Dọn dẹp) từ DB
    if (room.status === 'maintenance') return 'maintenance';
    if (room.status === 'cleaning') return 'cleaning';

    // 2. TÌM ĐƠN ĐẶT PHÒNG ĐANG HOẠT ĐỘNG cho phòng này
    // Chúng ta quét trong mảng 'reservations' đã lấy từ API
    const activeBooking = reservations.find(b => 
        b.room?.id === room.id && 
        ['pending', 'confirmed', 'checked_in'].includes(b.status)
    );

    if (activeBooking) {
        // Nếu đơn đó đã Check-in -> Hiện 'occupied' (Màu đen)
        if (activeBooking.status === 'checked_in') return 'occupied';
        // Nếu đơn là Pending hoặc Confirmed -> Hiện 'reserved' (Màu vàng)
        return 'reserved';
    }

    // 3. Nếu không có đơn nào đang hoạt động -> Hiện 'available' (Màu xanh)
    return 'available';
};

    const stats = {
        available: rooms.filter(r => getRoomLiveStatus(r) === 'available').length,
        occupied: rooms.filter(r => getRoomLiveStatus(r) === 'occupied').length,
        reserved: rooms.filter(r => getRoomLiveStatus(r) === 'reserved').length,
        cleaning: rooms.filter(r => getRoomLiveStatus(r) === 'cleaning').length,
        maintenance: rooms.filter(r => getRoomLiveStatus(r) === 'maintenance').length,
        total: rooms.length
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'occupied': return 'bg-zinc-900 text-white border-zinc-800 shadow-md';
            case 'cleaning': return 'bg-indigo-50 border-indigo-200 text-indigo-600';
            case 'maintenance': return 'bg-rose-50 border-rose-100 text-rose-600';
            case 'reserved': return 'bg-amber-50 border-amber-200 text-amber-700 ring-1 ring-amber-400';
            case 'available': return 'bg-white text-emerald-600 border-zinc-200 hover:border-emerald-500 shadow-sm';
            default: return 'bg-white text-zinc-400 border-zinc-200';
        }
    };

    return (
        <div className="h-screen bg-[#F1F3F5] flex font-sans text-zinc-900 overflow-hidden">
            
           
              {/* SIDEBAR TỔNG THỂ: Áp dụng cho mọi trang bên phía Staff */}
<aside className="w-72 bg-zinc-950 text-white flex flex-col h-screen sticky top-0 z-50 shadow-2xl flex-shrink-0 border-r border-white/5">
    <div className="p-8 border-b border-white/5 flex justify-center bg-black/20">
        <BrandLogo variant="light" size="sm" />
    </div>

    {/* Thêm class 'no-scrollbar' ở đây */}
    <nav className="flex-grow px-4 py-8 space-y-1.5 mt-2 text-left overflow-y-auto no-scrollbar">
        
        {user?.role === 'manager' && (
            <div className="mb-6 px-2">
                <button 
                    onClick={() => navigate('/manager')}
                    className="w-full flex items-center px-3 py-2 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-sm group hover:bg-amber-500 hover:text-zinc-950 transition-all duration-300"
                >
                    <div className="flex-shrink-0 mr-3">
                        <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                    </div>
                    <span className="text-[8px] font-black uppercase tracking-[0.1em]">
                        Back to Manager Dashboard
                    </span>
                </button>
                <div className="h-px bg-white/5 mt-6 w-full"></div>
            </div>
        )}

        <p className="px-6 text-[9px] font-bold uppercase tracking-[0.4em] text-zinc-600 mb-6 italic">Operations Center</p>
        
        <NavItem icon={LayoutDashboard} label="Dashboard" active={window.location.pathname === '/staff'} onClick={() => navigate('/staff')} />
        <NavItem icon={Calendar} label="Reservation Management" active={window.location.pathname === '/staff/reservations'} onClick={() => navigate('/staff/reservations')} />
        <NavItem icon={BedDouble} label="Room Management" active={window.location.pathname === '/staff/rooms'} onClick={() => navigate('/staff/rooms')} />
        <NavItem icon={Bell} label="Service Console" active={window.location.pathname === '/staff/services'} onClick={() => navigate('/staff/services')} />

        {/* ẨN MAINTENANCE REPORT NẾU LÀ MANAGER */}
        {user?.role !== 'manager' && (
            <NavItem 
                icon={AlertTriangle} 
                label="Maintenance Report" 
                active={window.location.pathname === '/staff/maintenance'} 
                onClick={() => navigate('/staff/maintenance')} 
                color="text-rose-400" 
            />
        )}
    </nav>

    {/* User Info & Sign Out Section */}
    <div className="p-6 bg-black/40 border-t border-white/5 space-y-4">
        <div className="flex items-center gap-3 px-2 text-left">
            <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center border border-amber-500/30 flex-shrink-0">
                <User className="w-4 h-4 text-amber-500" />
            </div>
            <div className="overflow-hidden">
                <p className="text-[10px] font-bold text-white uppercase tracking-wider truncate">
                    {user?.fullName || 'User'}
                </p>
                <p className="text-[8px] text-zinc-500 uppercase tracking-[0.2em]">
                    {user?.role === 'manager' ? 'General Manager' : 'Front Desk Agent'}
                </p>
            </div>
        </div>
        <button onClick={logout} className="w-full py-3 text-[10px] font-bold uppercase bg-rose-600/10 text-rose-500 hover:bg-rose-600 hover:text-white transition-all rounded-sm border border-rose-600/20 shadow-lg active:scale-95">
            Sign Out
        </button>
    </div>
</aside>

            {/* MAIN CONTENT AREA */}
            <main className="flex-grow h-screen overflow-y-auto p-10 xl:p-12 text-left bg-[#FDFDFD]">
                <header className="flex justify-between items-end mb-8 pb-6 border-b border-zinc-100">
                    <div>
                        <h1 className="text-3xl font-serif text-zinc-900 tracking-tight italic">Inventory Status Map</h1>
                        <p className="text-[9px] font-bold uppercase tracking-[0.4em] text-zinc-400 mt-1">Real-Time Property Asset Manifest</p>
                    </div>
                    <button onClick={loadData} className="p-3 bg-white border border-zinc-200 rounded-none shadow-sm hover:bg-zinc-50 transition-all group">
                        <RefreshCcw className={`w-4 h-4 text-zinc-400 group-hover:text-zinc-900 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </header>

                {/* 2. SUMMARY PROTOCOL */}
                <div className="grid grid-cols-5 gap-2 mb-10">
                    <SummaryCard label="Available" count={stats.available} icon={DoorOpen} color="text-emerald-600" bgColor="bg-emerald-50" />
                    <SummaryCard label="Occupied" count={stats.occupied} icon={User} color="text-zinc-900" bgColor="bg-zinc-100" />
                    <SummaryCard label="Reserved" count={stats.reserved} icon={BookmarkCheck} color="text-amber-600" bgColor="bg-amber-50" />
                    <SummaryCard label="Cleaning" count={stats.cleaning} icon={Sparkles} color="text-indigo-600" bgColor="bg-indigo-50" />
                    <SummaryCard label="Maintenance" count={stats.maintenance} icon={AlertTriangle} color="text-rose-600" bgColor="bg-rose-50" />
                </div>

                {/* 3. UNIT GRID (VUÔNG & GỌN) */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3 px-1 border-l-2 border-zinc-900 pl-3">
                        <Activity className="w-3 h-3 text-zinc-900" />
                        <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-900">Unit Distribution Manifest</h2>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 xl:grid-cols-8 gap-4 pb-20">
                        {rooms.map((room) => {
                            const liveStatus = getRoomLiveStatus(room);
                            const canRelease = liveStatus === 'cleaning' || liveStatus === 'maintenance';

                            return (
                                <div 
                                    key={room.id} 
                                    className={`p-3 border flex flex-col items-center justify-between aspect-square rounded-none relative group transition-all duration-200 hover:shadow-lg cursor-default overflow-hidden ${getStatusStyle(liveStatus)}`}
                                >
                                    {/* Floor Indicator */}
                                    <div className="text-[7px] font-black opacity-40 uppercase tracking-widest w-full text-left leading-none">
                                        F{room.floor}
                                    </div>

                                    {/* Room Number & Type */}
                                    <div className="flex flex-col items-center justify-center flex-1 w-full min-h-0">
                                        <span className="text-2xl font-serif font-black tracking-tight leading-none mb-1">
                                            {room.roomNumber}
                                        </span>
                                        <p className="text-[8px] uppercase font-bold tracking-tighter opacity-70 text-center w-full px-1 line-clamp-2 leading-[1.1]">
                                            {room.roomType?.name || 'Standard'}
                                        </p>
                                    </div>
                                    
                                    {/* NÚT BẤM "MARK READY" CHO PHÒNG ĐANG DỌN/SỬA */}
                                    {canRelease ? (
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); handleReleaseRoom(room.id, room.roomNumber); }}
                                            className="py-1 px-1 text-[8px] font-black uppercase bg-white text-zinc-900 border border-zinc-900 w-full text-center tracking-tighter mt-1 hover:bg-zinc-900 hover:text-white transition-colors flex items-center justify-center gap-1"
                                        >
                                            <CheckCircle className="w-2.5 h-2.5" /> Ready?
                                        </button>
                                    ) : (
                                        <div className={`py-1 px-1 text-[8px] font-black uppercase border w-full text-center tracking-tighter mt-1 ${
                                            liveStatus === 'occupied' ? 'bg-white/10 border-white/20' : 'bg-current/5 border-current'
                                        }`}>
                                            {liveStatus === 'reserved' ? 'Arriving' : liveStatus}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </main>
        </div>
    );
};

// --- SUB-COMPONENTS ---
const SummaryCard = ({ label, count, icon: Icon, color, bgColor }: any) => (
    <div className={`p-4 ${bgColor} rounded-none border border-zinc-200 shadow-sm transition-all hover:bg-white group text-left`}>
        <div className="flex items-center justify-between mb-1">
            <p className="text-xl font-serif font-black text-zinc-900 leading-none">{count}</p>
            <Icon className={`w-3.5 h-3.5 ${color}`} />
        </div>
        <p className={`text-[8px] font-black uppercase tracking-widest ${color} truncate`}>{label}</p>
    </div>
);

const NavItem = ({ icon: Icon, label, active = false, onClick, color = "text-zinc-500" }: any) => (
    <button onClick={onClick} className={`w-full flex items-start px-6 py-4 rounded-none text-[10px] font-bold uppercase tracking-[0.2em] transition-all group relative ${active ? 'bg-white/5 text-amber-500 shadow-xl' : `hover:bg-white/5 hover:text-white ${color}`}`}>
        <div className="flex-shrink-0 w-6 flex justify-center mr-4 mt-0.5"><Icon className={`w-4 h-4 transition-colors ${active ? 'text-amber-500' : 'text-zinc-500 group-hover:text-white'}`} /></div>
        <span className="leading-relaxed text-left flex-grow break-words max-w-[120px]">{label}</span>
        {active && <div className="absolute right-0 top-0 bottom-0 w-1 bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"></div>}
    </button>
);

export default RoomsManagementPage;
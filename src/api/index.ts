import axiosClient from './axiosClient';

/**
 * GrandView Heritage Collection - API Service Layer
 * Đã tinh chỉnh để bóc tách dữ liệu chính xác từ Backend Response
 */
export const api = {
    
    // --- AUTHENTICATION ---
    login: async (email: string, password: string) => {
        const response = await axiosClient.post('/auth/login', { email, password });
        return response.data;
    },

    // --- PUBLIC FEATURES ---
    searchRooms: async (params?: any) => (await axiosClient.get('/public/rooms/search', { params })).data,
    getRoomTypes: async () => (await axiosClient.get('/public/room-types')).data,
    getServices: async () => (await axiosClient.get('/public/services')).data,
    createBooking: async (data: any) => (await axiosClient.post('/public/bookings', data)).data,
    getBookingsByPhone: async (phone: string) => (await axiosClient.get(`/public/bookings/search/${phone}`)).data,
    getBookingByCode: async (code: string) => (await axiosClient.get(`/public/bookings/code/${code}`)).data,
    cancelBooking: async (id: string) => (await axiosClient.post(`/public/bookings/${id}/cancel`)).data,

    // --- STAFF FEATURES ---
    getAllRooms: async () => {
        const response = await axiosClient.get('/staff/rooms');
        return response.data.rooms || response.data;
    },

    getReservations: async (params?: any) => {
        const response = await axiosClient.get('/staff/reservations', { params });
        return response.data.bookings || response.data;
    },

    confirmPayment: async (id: string) => (await axiosClient.post(`/staff/reservations/${id}/confirm-payment`)).data,
    createWalkIn: async (data: { customerData: any, bookingData: any }) => (await axiosClient.post('/staff/reservations/walkin', data)).data,
    updateBooking: async (id: string, data: any) => (await axiosClient.patch(`/staff/reservations/${id}`, data)).data,
    updateRoomStatus: async (id: string, status: string) => (await axiosClient.patch(`/staff/rooms/${id}/status`, { status })).data,
    checkIn: async (id: string) => axiosClient.post(`/staff/reservations/${id}/checkin`),
    checkOut: async (id: string) => axiosClient.post(`/staff/reservations/${id}/checkout`),
    reportMaintenance: async (data: any) => (await axiosClient.post('/staff/maintenance', data)).data,
    getMaintenanceReports: async () => (await axiosClient.get('/staff/maintenance')).data,
    resolveMaintenance: async (id: string, roomId: string) => (await axiosClient.patch(`/staff/maintenance/${id}/resolve`, { roomId })).data,

    // --- MANAGER FEATURES ---

    // HR Management
    getAllStaff: async () => {
        const response = await axiosClient.get('/manager/staff');
        return response.data.staff || response.data;
    },
    createStaff: async (data: any) => axiosClient.post('/manager/staff', data),
    updateStaff: async (id: string, data: any) => axiosClient.put(`/manager/staff/${id}`, data),
    deleteStaff: async (id: string) => axiosClient.delete(`/manager/staff/${id}`),

    // Pricing & Yield (Audit Logs Added)
    getPriceHistory: async () => {
        const response = await axiosClient.get('/manager/pricing/history');
        return response.data.history || response.data;
    },
    updateRoomPrice: async (typeId: string, price: number) => 
        axiosClient.put(`/manager/pricing/${typeId}`, { price }),

    // Scheduling (Sửa getWorkSchedules -> getSchedule để khớp Controller)
   getSchedule: async () => {
        const response = await axiosClient.get('/manager/schedule');
        return response.data;
    },
    assignSchedule: async (data: any) => axiosClient.post('/manager/schedule', data),
    updateSchedule: async (id: string, data: any) => axiosClient.put(`/manager/schedule/${id}`, data),
    deleteSchedule: async (id: string) => axiosClient.delete(`/manager/schedule/${id}`),
    sendWeeklySchedule: async (data: { weekStart: string, schedules: any[] }) => 
        axiosClient.post('/manager/schedule/send-email', data),
    
    // Marketing
    getPublicPromotions: async () => (await axiosClient.get('/public/promotions')).data,
    getPromotions: async () => (await axiosClient.get('/manager/promotions')).data,
    // ...

    // Marketing & Reports
    getPromotions: async () => (await axiosClient.get('/manager/promotions')).data,
    createPromotion: async (data: any) => axiosClient.post('/manager/promotions', data),
    deletePromotion: async (id: string) => axiosClient.delete(`/manager/promotions/${id}`),
    getRevenueReport: async () => (await axiosClient.get('/manager/reports/revenue')).data,
    // Thêm vào trong đối tượng api của file src/api/index.ts
validatePromotion: async (code: string) => {
    const response = await axiosClient.post('/public/promotions/validate', { code });
    return response.data; // Trả về { valid: true, discountValue, discountType }
},
};
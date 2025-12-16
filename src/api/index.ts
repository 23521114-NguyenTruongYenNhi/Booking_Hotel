// src/api/index.ts
import { RoomType, Room, Booking, User, SearchParams } from '../types';
import { mockRoomTypes, mockRooms } from '../mocks/roomTypes'; // Đảm bảo đường dẫn đúng

// Giả lập độ trễ mạng (Network delay)
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
    // 1. Đăng nhập
    login: async (email: string, password: string) => {
        await delay(1000);
        // Mock login đơn giản
        if (password === '123' || password.length > 0) { // Chấp nhận mọi password demo
            const role = email.includes('manager') ? 'manager' : 'staff';
            return {
                token: 'fake-jwt-token',
                user: {
                    id: 'u1',
                    email,
                    fullName: role === 'manager' ? 'Quản Lý Cấp Cao' : 'Nhân Viên Lễ Tân',
                    role,
                    phone: '0901234567'
                } as User
            };
        }
        throw new Error('Login failed');
    },

    // 2. Lấy danh sách loại phòng
    getRoomTypes: async () => {
        await delay(500);
        return { roomTypes: mockRoomTypes };
    },

    // 3. Tìm kiếm phòng
    searchRooms: async (params: SearchParams) => {
        await delay(800);
        console.log('Searching with params:', params);
        // Trả về tất cả phòng có trạng thái 'available' để demo
        const availableRooms = mockRooms.filter(r => r.status === 'available');
        return { rooms: availableRooms };
    },

    // 4. Tạo đặt phòng (QUAN TRỌNG: Phải trả về object có key "booking")
    createBooking: async (data: any) => {
        await delay(1000);
        const newBooking: Booking = {
            id: `bk_${Date.now()}`,
            bookingCode: `BK${new Date().getFullYear()}${Date.now().toString().slice(-6)}`,
            customerId: `cus_${Date.now()}`,
            customer: data.customer,
            roomId: data.roomId,
            room: mockRooms.find(r => r.id === data.roomId), // Map lại thông tin phòng
            checkInDate: data.checkInDate,
            checkOutDate: data.checkOutDate,
            numGuests: data.numGuests,
            status: 'pending',
            totalPrice: 1000000, // Giá demo
            specialRequests: data.specialRequests,
            createdAt: new Date().toISOString()
        };

        // Trả về đúng cấu trúc mà BookingPage đang đợi: response.booking
        return { booking: newBooking };
    },

    // 5. Thanh toán
    createPayment: async (data: { bookingId: string, paymentMethod: string }) => {
        await delay(1500);
        return {
            success: true,
            bookingCode: `BK-CONFIRMED-${Date.now().toString().slice(-4)}`
        };
    },

    // 6. Tra cứu đặt phòng
    lookupBooking: async (params: { bookingCode?: string, phone?: string }) => {
        await delay(1000);
        return { bookings: [] }; // Trả về mảng rỗng hoặc mock data nếu muốn test
    },

    cancelBooking: async (id: string) => {
        await delay(500);
        return { success: true };
    }
};
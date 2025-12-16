export interface RoomType {
    id: string;
    name: string;
    description: string;
    basePrice: number;
    capacity: number;
    sizeSqm: number;
    amenities: string[];
    images: string[];
}

export interface Room {
    id: string;
    roomNumber: string;
    roomTypeId: string;
    roomType?: RoomType;
    floor: number;
    status: 'available' | 'occupied' | 'maintenance' | 'cleaning';
    notes?: string;
}

export interface Customer {
    id?: string;
    fullName: string;
    phone: string;
    email: string;
}

export interface Booking {
    id: string;
    bookingCode: string;
    customerId: string;
    customer?: Customer;
    roomId: string;
    room?: Room;
    checkInDate: string;
    checkOutDate: string;
    numGuests: number;
    status: 'pending' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';
    totalPrice: number;
    specialRequests?: string;
    createdAt: string;
    checkedInAt?: string;
    checkedOutAt?: string;
}

export interface Payment {
    id: string;
    bookingId: string;
    amount: number;
    paymentMethod: 'online' | 'cash' | 'card';
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    transactionId?: string;
    paymentGateway?: string;
    paymentDate?: string;
}

export interface User {
    id: string;
    email: string;
    fullName: string;
    phone?: string;
    role: 'staff' | 'manager';
}

export interface AuthState {
    isAuthenticated: boolean;
    user: User | null;
    token: string | null;
}

export interface SearchParams {
    checkIn?: string;
    checkOut?: string;
    roomType?: string;
    minPrice?: number;
    maxPrice?: number;
}

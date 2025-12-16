// src/store/bookingStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware'; // Thêm dòng này
import { Room, Booking, SearchParams } from '../types';

interface BookingStore {
    searchParams: SearchParams;
    selectedRoom: Room | null;
    currentBooking: Booking | null;
    setSearchParams: (params: SearchParams) => void;
    setSelectedRoom: (room: Room | null) => void;
    setCurrentBooking: (booking: Booking | null) => void;
    clearBooking: () => void;
}

export const useBookingStore = create<BookingStore>()(
    persist(
        (set) => ({
            searchParams: {},
            selectedRoom: null,
            currentBooking: null,
            setSearchParams: (params) => set({ searchParams: params }),
            setSelectedRoom: (room) => set({ selectedRoom: room }),
            setCurrentBooking: (booking) => set({ currentBooking: booking }),
            clearBooking: () => set({ selectedRoom: null, currentBooking: null }),
        }),
        {
            name: 'booking-storage', // Tên key trong Storage
            storage: createJSONStorage(() => sessionStorage), // Dùng sessionStorage (tắt tab là mất) để an toàn hơn localStorage
        }
    )
);
import { RoomType, Room } from '../types';

export const mockRoomTypes: RoomType[] = [
    {
        id: '1',
        name: 'Executive Suite',
        description: 'Luxurious suite with separate living area, king-size bed, and premium amenities. Perfect for business travelers and special occasions.',
        basePrice: 350,
        capacity: 2,
        sizeSqm: 55,
        amenities: ['King Bed', 'City View', 'Work Desk', 'Mini Bar', 'Coffee Machine', 'Smart TV', 'Premium Bathroom'],
        images: [
            'https://images.unsplash.com/photo-1759223198981-661cadbbff36?w=1080&q=80',
            'https://images.unsplash.com/photo-1590490359854-dfba19688d70?w=1080&q=80'
        ]
    },
    {
        id: '2',
        name: 'Deluxe Room',
        description: 'Elegant room featuring modern design, comfortable bedding, and all essential amenities for a perfect stay.',
        basePrice: 250,
        capacity: 2,
        sizeSqm: 42,
        amenities: ['Queen Bed', 'Garden View', 'Work Desk', 'Mini Fridge', 'Smart TV', 'Rain Shower'],
        images: [
            'https://images.unsplash.com/photo-1758448755969-8791367cf5c5?w=1080&q=80',
            'https://images.unsplash.com/photo-1760067537723-bb12d2674e15?w=1080&q=80'
        ]
    },
    {
        id: '3',
        name: 'Standard Room',
        description: 'Comfortable and cozy room with quality amenities. Great value for solo travelers and couples.',
        basePrice: 150,
        capacity: 2,
        sizeSqm: 32,
        amenities: ['Queen Bed', 'City View', 'Work Desk', 'TV', 'Private Bathroom', 'Free WiFi'],
        images: [
            'https://images.unsplash.com/photo-1760067538068-03d10481bacb?w=1080&q=80',
            'https://images.unsplash.com/photo-1558277872-bb3f50054da2?w=1080&q=80'
        ]
    },
    {
        id: '4',
        name: 'Family Suite',
        description: 'Spacious suite with two bedrooms, perfect for families. Includes separate living area and family-friendly amenities.',
        basePrice: 450,
        capacity: 4,
        sizeSqm: 65,
        amenities: ['2 Queen Beds', 'Living Area', 'Kitchenette', 'Sofa Bed', 'Smart TV', 'Large Bathroom', 'Balcony'],
        images: [
            'https://images.unsplash.com/photo-1761039265583-9489b4246454?w=1080&q=80',
            'https://images.unsplash.com/photo-1641851962761-43d3c1a34360?w=1080&q=80'
        ]
    }
];

export const mockRooms: Room[] = [
    // Executive Suites
    { id: 'r1', roomNumber: '501', roomTypeId: '1', floor: 5, status: 'available' },
    { id: 'r2', roomNumber: '502', roomTypeId: '1', floor: 5, status: 'available' },
    { id: 'r3', roomNumber: '503', roomTypeId: '1', floor: 5, status: 'occupied' },

    // Deluxe Rooms
    { id: 'r4', roomNumber: '401', roomTypeId: '2', floor: 4, status: 'available' },
    { id: 'r5', roomNumber: '402', roomTypeId: '2', floor: 4, status: 'available' },
    { id: 'r6', roomNumber: '403', roomTypeId: '2', floor: 4, status: 'cleaning' },
    { id: 'r7', roomNumber: '404', roomTypeId: '2', floor: 4, status: 'available' },

    // Standard Rooms
    { id: 'r8', roomNumber: '301', roomTypeId: '3', floor: 3, status: 'available' },
    { id: 'r9', roomNumber: '302', roomTypeId: '3', floor: 3, status: 'available' },
    { id: 'r10', roomNumber: '303', roomTypeId: '3', floor: 3, status: 'available' },
    { id: 'r11', roomNumber: '304', roomTypeId: '3', floor: 3, status: 'maintenance' },

    // Family Suites
    { id: 'r12', roomNumber: '601', roomTypeId: '4', floor: 6, status: 'available' },
    { id: 'r13', roomNumber: '602', roomTypeId: '4', floor: 6, status: 'available' }
];

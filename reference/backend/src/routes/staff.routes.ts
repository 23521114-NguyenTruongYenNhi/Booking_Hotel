import { Router } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.middleware';
import { UserRole } from '../entities/User';
import { AppDataSource } from '../database/data-source';
import { Booking, BookingStatus } from '../entities/Booking';
import { Room, RoomStatus } from '../entities/Room';

const router = Router();

// All routes require staff authentication
router.use(authenticate);
router.use(authorize(UserRole.STAFF, UserRole.MANAGER));

// Get all reservations
router.get('/reservations', async (req: AuthRequest, res) => {
    try {
        const { status, checkInDate, roomNumber } = req.query;

        const bookingRepo = AppDataSource.getRepository(Booking);
        let query = bookingRepo.createQueryBuilder('booking')
            .leftJoinAndSelect('booking.customer', 'customer')
            .leftJoinAndSelect('booking.room', 'room')
            .leftJoinAndSelect('room.roomType', 'roomType')
            .orderBy('booking.checkInDate', 'ASC');

        if (status) {
            query = query.where('booking.status = :status', { status });
        }

        if (checkInDate) {
            query = query.andWhere('booking.checkInDate = :checkInDate', { checkInDate });
        }

        if (roomNumber) {
            query = query.andWhere('room.roomNumber = :roomNumber', { roomNumber });
        }

        const bookings = await query.getMany();
        res.json({ bookings });
    } catch (error) {
        console.error('Reservations fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch reservations' });
    }
});

// Get reservation details
router.get('/reservations/:id', async (req: AuthRequest, res) => {
    try {
        const bookingRepo = AppDataSource.getRepository(Booking);
        const booking = await bookingRepo.findOne({
            where: { id: req.params.id },
            relations: ['customer', 'room', 'room.roomType', 'createdBy']
        });

        if (!booking) {
            return res.status(404).json({ error: 'Reservation not found' });
        }

        res.json({ booking });
    } catch (error) {
        console.error('Reservation details error:', error);
        res.status(500).json({ error: 'Failed to fetch reservation details' });
    }
});

// Update reservation
router.put('/reservations/:id', async (req: AuthRequest, res) => {
    try {
        const { checkInDate, checkOutDate, numGuests, specialRequests } = req.body;

        const bookingRepo = AppDataSource.getRepository(Booking);
        const booking = await bookingRepo.findOne({ where: { id: req.params.id } });

        if (!booking) {
            return res.status(404).json({ error: 'Reservation not found' });
        }

        if (checkInDate) booking.checkInDate = new Date(checkInDate);
        if (checkOutDate) booking.checkOutDate = new Date(checkOutDate);
        if (numGuests) booking.numGuests = numGuests;
        if (specialRequests !== undefined) booking.specialRequests = specialRequests;

        await bookingRepo.save(booking);
        res.json({ booking, message: 'Reservation updated successfully' });
    } catch (error) {
        console.error('Reservation update error:', error);
        res.status(500).json({ error: 'Failed to update reservation' });
    }
});

// Check-in
router.post('/reservations/:id/checkin', async (req: AuthRequest, res) => {
    try {
        const bookingRepo = AppDataSource.getRepository(Booking);
        const roomRepo = AppDataSource.getRepository(Room);

        const booking = await bookingRepo.findOne({
            where: { id: req.params.id },
            relations: ['room']
        });

        if (!booking) {
            return res.status(404).json({ error: 'Reservation not found' });
        }

        if (booking.status !== BookingStatus.CONFIRMED) {
            return res.status(400).json({ error: 'Can only check-in confirmed bookings' });
        }

        booking.status = BookingStatus.CHECKED_IN;
        booking.checkedInAt = new Date();
        await bookingRepo.save(booking);

        // Update room status
        booking.room.status = RoomStatus.OCCUPIED;
        await roomRepo.save(booking.room);

        res.json({ booking, message: 'Check-in completed successfully' });
    } catch (error) {
        console.error('Check-in error:', error);
        res.status(500).json({ error: 'Failed to check-in' });
    }
});

// Check-out
router.post('/reservations/:id/checkout', async (req: AuthRequest, res) => {
    try {
        const bookingRepo = AppDataSource.getRepository(Booking);
        const roomRepo = AppDataSource.getRepository(Room);

        const booking = await bookingRepo.findOne({
            where: { id: req.params.id },
            relations: ['room']
        });

        if (!booking) {
            return res.status(404).json({ error: 'Reservation not found' });
        }

        if (booking.status !== BookingStatus.CHECKED_IN) {
            return res.status(400).json({ error: 'Can only check-out checked-in bookings' });
        }

        booking.status = BookingStatus.CHECKED_OUT;
        booking.checkedOutAt = new Date();
        await bookingRepo.save(booking);

        // Update room status to cleaning
        booking.room.status = RoomStatus.CLEANING;
        await roomRepo.save(booking.room);

        res.json({ booking, message: 'Check-out completed successfully' });
    } catch (error) {
        console.error('Check-out error:', error);
        res.status(500).json({ error: 'Failed to check-out' });
    }
});

// Update room status
router.put('/rooms/:id/status', async (req: AuthRequest, res) => {
    try {
        const { status } = req.body;

        if (!Object.values(RoomStatus).includes(status)) {
            return res.status(400).json({ error: 'Invalid room status' });
        }

        const roomRepo = AppDataSource.getRepository(Room);
        const room = await roomRepo.findOne({ where: { id: req.params.id } });

        if (!room) {
            return res.status(404).json({ error: 'Room not found' });
        }

        room.status = status;
        await roomRepo.save(room);

        res.json({ room, message: 'Room status updated successfully' });
    } catch (error) {
        console.error('Room status update error:', error);
        res.status(500).json({ error: 'Failed to update room status' });
    }
});

// Get all rooms with status
router.get('/rooms', async (req: AuthRequest, res) => {
    try {
        const roomRepo = AppDataSource.getRepository(Room);
        const rooms = await roomRepo.find({ relations: ['roomType'] });
        res.json({ rooms });
    } catch (error) {
        console.error('Rooms fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch rooms' });
    }
});

export default router;

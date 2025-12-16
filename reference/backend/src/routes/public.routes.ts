import { Router } from 'express';
import { AppDataSource } from '../database/data-source';
import { Room } from '../entities/Room';
import { RoomType } from '../entities/RoomType';
import { Booking, BookingStatus } from '../entities/Booking';
import { Customer } from '../entities/Customer';
import { Payment, PaymentStatus, PaymentMethod } from '../entities/Payment';
import { Between, Not, In } from 'typeorm';

const router = Router();

// Search available rooms
router.get('/rooms/search', async (req, res) => {
    try {
        const { checkIn, checkOut, roomType, minPrice, maxPrice } = req.query;

        const roomTypeRepo = AppDataSource.getRepository(RoomType);
        const roomRepo = AppDataSource.getRepository(Room);
        const bookingRepo = AppDataSource.getRepository(Booking);

        // Get all rooms with their types
        let query = roomRepo.createQueryBuilder('room')
            .leftJoinAndSelect('room.roomType', 'roomType')
            .where('room.status = :status', { status: 'available' });

        // Filter by room type if provided
        if (roomType) {
            query = query.andWhere('roomType.name = :roomType', { roomType });
        }

        // Filter by price range
        if (minPrice) {
            query = query.andWhere('roomType.basePrice >= :minPrice', { minPrice: parseFloat(minPrice as string) });
        }
        if (maxPrice) {
            query = query.andWhere('roomType.basePrice <= :maxPrice', { maxPrice: parseFloat(maxPrice as string) });
        }

        let availableRooms = await query.getMany();

        // Filter out rooms with conflicting bookings if dates provided
        if (checkIn && checkOut) {
            const checkInDate = new Date(checkIn as string);
            const checkOutDate = new Date(checkOut as string);

            const conflictingBookings = await bookingRepo.find({
                where: {
                    status: In([BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN]),
                    checkInDate: Between(checkInDate, checkOutDate)
                }
            });

            const bookedRoomIds = conflictingBookings.map(b => b.roomId);
            availableRooms = availableRooms.filter(room => !bookedRoomIds.includes(room.id));
        }

        res.json({ rooms: availableRooms });
    } catch (error) {
        console.error('Room search error:', error);
        res.status(500).json({ error: 'Failed to search rooms' });
    }
});

// Get room types
router.get('/room-types', async (req, res) => {
    try {
        const roomTypeRepo = AppDataSource.getRepository(RoomType);
        const roomTypes = await roomTypeRepo.find();
        res.json({ roomTypes });
    } catch (error) {
        console.error('Room types error:', error);
        res.status(500).json({ error: 'Failed to fetch room types' });
    }
});

// Get room details
router.get('/rooms/:id', async (req, res) => {
    try {
        const roomRepo = AppDataSource.getRepository(Room);
        const room = await roomRepo.findOne({
            where: { id: req.params.id },
            relations: ['roomType']
        });

        if (!room) {
            return res.status(404).json({ error: 'Room not found' });
        }

        res.json({ room });
    } catch (error) {
        console.error('Room details error:', error);
        res.status(500).json({ error: 'Failed to fetch room details' });
    }
});

// Create booking (without login)
router.post('/bookings', async (req, res) => {
    try {
        const { roomId, checkInDate, checkOutDate, numGuests, specialRequests, customer } = req.body;

        // Validate input
        if (!roomId || !checkInDate || !checkOutDate || !customer) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const customerRepo = AppDataSource.getRepository(Customer);
        const roomRepo = AppDataSource.getRepository(Room);
        const bookingRepo = AppDataSource.getRepository(Booking);

        // Check room availability
        const room = await roomRepo.findOne({
            where: { id: roomId },
            relations: ['roomType']
        });

        if (!room || room.status !== 'available') {
            return res.status(400).json({ error: 'Room not available' });
        }

        // Create or find customer
        let customerRecord = await customerRepo.findOne({ where: { phone: customer.phone } });
        if (!customerRecord) {
            customerRecord = customerRepo.create({
                fullName: customer.fullName,
                phone: customer.phone,
                email: customer.email
            });
            await customerRepo.save(customerRecord);
        }

        // Calculate total price
        const nights = Math.ceil((new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (1000 * 60 * 60 * 24));
        const totalPrice = parseFloat(room.roomType.basePrice.toString()) * nights;

        // Create booking
        const booking = bookingRepo.create({
            customerId: customerRecord.id,
            roomId: room.id,
            checkInDate: new Date(checkInDate),
            checkOutDate: new Date(checkOutDate),
            numGuests: numGuests || 1,
            totalPrice,
            specialRequests,
            status: BookingStatus.PENDING
        });
        await bookingRepo.save(booking);

        res.status(201).json({
            booking,
            message: 'Booking created successfully. Please proceed to payment.'
        });
    } catch (error) {
        console.error('Booking creation error:', error);
        res.status(500).json({ error: 'Failed to create booking' });
    }
});

// Get booking by code or phone
router.get('/bookings/lookup', async (req, res) => {
    try {
        const { bookingCode, phone } = req.query;

        if (!bookingCode && !phone) {
            return res.status(400).json({ error: 'Booking code or phone number required' });
        }

        const bookingRepo = AppDataSource.getRepository(Booking);

        let bookings;
        if (bookingCode) {
            const booking = await bookingRepo.findOne({
                where: { bookingCode: bookingCode as string },
                relations: ['customer', 'room', 'room.roomType']
            });
            bookings = booking ? [booking] : [];
        } else {
            const customerRepo = AppDataSource.getRepository(Customer);
            const customers = await customerRepo.find({ where: { phone: phone as string } });
            const customerIds = customers.map(c => c.id);

            bookings = await bookingRepo.find({
                where: { customerId: In(customerIds) },
                relations: ['customer', 'room', 'room.roomType'],
                order: { createdAt: 'DESC' }
            });
        }

        res.json({ bookings });
    } catch (error) {
        console.error('Booking lookup error:', error);
        res.status(500).json({ error: 'Failed to lookup booking' });
    }
});

// Cancel booking
router.post('/bookings/:id/cancel', async (req, res) => {
    try {
        const bookingRepo = AppDataSource.getRepository(Booking);
        const booking = await bookingRepo.findOne({ where: { id: req.params.id } });

        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        if (booking.status === BookingStatus.CANCELLED) {
            return res.status(400).json({ error: 'Booking already cancelled' });
        }

        // Check cancellation policy (2 days before check-in)
        const daysUntilCheckIn = Math.ceil((booking.checkInDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        const refundEligible = daysUntilCheckIn >= 2;

        booking.status = BookingStatus.CANCELLED;
        booking.cancelledAt = new Date();
        booking.cancellationReason = req.body.reason || 'Customer cancellation';
        await bookingRepo.save(booking);

        // Process refund if eligible
        if (refundEligible) {
            const paymentRepo = AppDataSource.getRepository(Payment);
            const payment = await paymentRepo.findOne({ where: { bookingId: booking.id } });
            if (payment && payment.status === PaymentStatus.COMPLETED) {
                payment.status = PaymentStatus.REFUNDED;
                payment.refundAmount = payment.amount;
                payment.refundDate = new Date();
                await paymentRepo.save(payment);
            }
        }

        res.json({
            message: 'Booking cancelled successfully',
            refundEligible,
            refundMessage: refundEligible ? 'Full refund will be processed' : 'No refund available (less than 2 days before check-in)'
        });
    } catch (error) {
        console.error('Booking cancellation error:', error);
        res.status(500).json({ error: 'Failed to cancel booking' });
    }
});

// Create payment (mock payment gateway)
router.post('/payments', async (req, res) => {
    try {
        const { bookingId, paymentMethod } = req.body;

        if (!bookingId || !paymentMethod) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const bookingRepo = AppDataSource.getRepository(Booking);
        const paymentRepo = AppDataSource.getRepository(Payment);

        const booking = await bookingRepo.findOne({ where: { id: bookingId } });
        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        // Create payment record
        const payment = paymentRepo.create({
            bookingId: booking.id,
            amount: booking.totalPrice,
            paymentMethod: paymentMethod as PaymentMethod,
            status: PaymentStatus.COMPLETED, // Mock payment always succeeds
            transactionId: `TXN${Date.now()}`,
            paymentGateway: 'Stripe',
            paymentDate: new Date()
        });
        await paymentRepo.save(payment);

        // Update booking status
        booking.status = BookingStatus.CONFIRMED;
        await bookingRepo.save(booking);

        res.json({
            payment,
            message: 'Payment completed successfully',
            bookingCode: booking.bookingCode
        });
    } catch (error) {
        console.error('Payment error:', error);
        res.status(500).json({ error: 'Payment failed' });
    }
});

export default router;

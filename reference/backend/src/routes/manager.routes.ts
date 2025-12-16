import { Router } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.middleware';
import { UserRole, User } from '../entities/User';
import { AppDataSource } from '../database/data-source';
import { Booking } from '../entities/Booking';
import { Payment } from '../entities/Payment';
import { RoomType } from '../entities/RoomType';
import bcrypt from 'bcrypt';

const router = Router();

// All routes require manager authentication
router.use(authenticate);
router.use(authorize(UserRole.MANAGER));

// ============= Staff Management =============

// Get all staff
router.get('/staff', async (req: AuthRequest, res) => {
    try {
        const userRepo = AppDataSource.getRepository(User);
        const staff = await userRepo.find({
            where: [{ role: UserRole.STAFF }, { role: UserRole.MANAGER }],
            order: { createdAt: 'DESC' }
        });

        const staffWithoutPassword = staff.map(s => ({
            id: s.id,
            email: s.email,
            fullName: s.fullName,
            phone: s.phone,
            role: s.role,
            isActive: s.isActive,
            lastLogin: s.lastLogin,
            createdAt: s.createdAt
        }));

        res.json({ staff: staffWithoutPassword });
    } catch (error) {
        console.error('Staff fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch staff' });
    }
});

// Create new staff
router.post('/staff', async (req: AuthRequest, res) => {
    try {
        const { email, password, fullName, phone, role } = req.body;

        if (!email || !password || !fullName || !role) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        if (password.length < 8) {
            return res.status(400).json({ error: 'Password must be at least 8 characters' });
        }

        const userRepo = AppDataSource.getRepository(User);

        // Check if email exists
        const existing = await userRepo.findOne({ where: { email } });
        if (existing) {
            return res.status(400).json({ error: 'Email already exists' });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = userRepo.create({
            email,
            passwordHash,
            fullName,
            phone,
            role: role as UserRole,
            isActive: true
        });

        await userRepo.save(user);

        res.status(201).json({
            message: 'Staff created successfully',
            staff: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Staff creation error:', error);
        res.status(500).json({ error: 'Failed to create staff' });
    }
});

// Update staff
router.put('/staff/:id', async (req: AuthRequest, res) => {
    try {
        const { fullName, phone, role, isActive } = req.body;

        const userRepo = AppDataSource.getRepository(User);
        const user = await userRepo.findOne({ where: { id: req.params.id } });

        if (!user) {
            return res.status(404).json({ error: 'Staff not found' });
        }

        if (fullName) user.fullName = fullName;
        if (phone) user.phone = phone;
        if (role) user.role = role as UserRole;
        if (isActive !== undefined) user.isActive = isActive;

        await userRepo.save(user);

        res.json({
            message: 'Staff updated successfully',
            staff: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                isActive: user.isActive
            }
        });
    } catch (error) {
        console.error('Staff update error:', error);
        res.status(500).json({ error: 'Failed to update staff' });
    }
});

// Delete staff
router.delete('/staff/:id', async (req: AuthRequest, res) => {
    try {
        const userRepo = AppDataSource.getRepository(User);
        const user = await userRepo.findOne({ where: { id: req.params.id } });

        if (!user) {
            return res.status(404).json({ error: 'Staff not found' });
        }

        // Don't allow deleting yourself
        if (user.id === req.user!.id) {
            return res.status(400).json({ error: 'Cannot delete your own account' });
        }

        await userRepo.remove(user);
        res.json({ message: 'Staff deleted successfully' });
    } catch (error) {
        console.error('Staff deletion error:', error);
        res.status(500).json({ error: 'Failed to delete staff' });
    }
});

// ============= Reports =============

// Revenue report
router.get('/reports/revenue', async (req: AuthRequest, res) => {
    try {
        const { startDate, endDate } = req.query;

        const paymentRepo = AppDataSource.getRepository(Payment);

        let query = paymentRepo.createQueryBuilder('payment')
            .select('DATE_TRUNC(\'month\', payment.paymentDate)', 'month')
            .addSelect('COUNT(DISTINCT payment.bookingId)', 'totalBookings')
            .addSelect('SUM(payment.amount)', 'totalRevenue')
            .addSelect('AVG(payment.amount)', 'averageBookingValue')
            .where('payment.status = :status', { status: 'completed' })
            .groupBy('DATE_TRUNC(\'month\', payment.paymentDate)')
            .orderBy('month', 'DESC');

        if (startDate) {
            query = query.andWhere('payment.paymentDate >= :startDate', { startDate });
        }
        if (endDate) {
            query = query.andWhere('payment.paymentDate <= :endDate', { endDate });
        }

        const revenue = await query.getRawMany();
        res.json({ revenue });
    } catch (error) {
        console.error('Revenue report error:', error);
        res.status(500).json({ error: 'Failed to generate revenue report' });
    }
});

// Occupancy report
router.get('/reports/occupancy', async (req: AuthRequest, res) => {
    try {
        const result = await AppDataSource.query(`
      SELECT * FROM room_occupancy_view
    `);

        res.json({ occupancy: result });
    } catch (error) {
        console.error('Occupancy report error:', error);
        res.status(500).json({ error: 'Failed to generate occupancy report' });
    }
});

// Booking statistics
router.get('/reports/bookings', async (req: AuthRequest, res) => {
    try {
        const bookingRepo = AppDataSource.getRepository(Booking);

        const stats = await bookingRepo
            .createQueryBuilder('booking')
            .select('booking.status', 'status')
            .addSelect('COUNT(*)', 'count')
            .groupBy('booking.status')
            .getRawMany();

        res.json({ statistics: stats });
    } catch (error) {
        console.error('Booking statistics error:', error);
        res.status(500).json({ error: 'Failed to generate booking statistics' });
    }
});

// ============= Room Price Management =============

// Update room type price
router.put('/room-types/:id/price', async (req: AuthRequest, res) => {
    try {
        const { basePrice } = req.body;

        if (!basePrice || basePrice < 0) {
            return res.status(400).json({ error: 'Invalid price' });
        }

        const roomTypeRepo = AppDataSource.getRepository(RoomType);
        const roomType = await roomTypeRepo.findOne({ where: { id: req.params.id } });

        if (!roomType) {
            return res.status(404).json({ error: 'Room type not found' });
        }

        roomType.basePrice = basePrice;
        await roomTypeRepo.save(roomType);

        res.json({ roomType, message: 'Room price updated successfully' });
    } catch (error) {
        console.error('Price update error:', error);
        res.status(500).json({ error: 'Failed to update price' });
    }
});

export default router;

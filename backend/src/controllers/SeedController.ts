import { Request, Response } from "express";
import { AppDataSource } from "../database/data-source";
import { Booking, BookingStatus } from "../entities/Booking";
import { Room, RoomStatus } from "../entities/Room";
import { Customer } from "../entities/Customer";
import { Payment } from "../entities/Payment";
import { sendBookingEmail } from "../services/emailService"; // Import service gửi mail

export class StaffController {
    /**
     * 1. LẤY DANH SÁCH ĐẶT PHÒNG (RESERVATIONS)
     */
    static getReservations = async (req: Request, res: Response) => {
        try {
            const bookingRepo = AppDataSource.getRepository(Booking);
            const bookings = await bookingRepo.find({
                relations: ["customer", "room", "room.roomType", "services"],
                order: { createdAt: "DESC" }
            });
            return res.json(bookings);
        } catch (error) {
            return res.status(500).json({ message: "Failed to fetch reservations" });
        }
    };

    /**
     * 2. XÁC NHẬN THANH TOÁN (ONLINE BOOKING)
     * Kích hoạt gửi email sau khi trạng thái chuyển sang Confirmed
     */
    static confirmPayment = async (req: Request, res: Response) => {
        const { bookingId } = req.params;
        try {
            const bookingRepo = AppDataSource.getRepository(Booking);
            const booking = await bookingRepo.findOne({
                where: { id: bookingId },
                relations: ["customer", "room", "room.roomType", "services"]
            });

            if (!booking) return res.status(404).json({ message: "Booking registry not found" });

            // Cập nhật trạng thái booking
            booking.status = BookingStatus.CONFIRMED;
            await bookingRepo.save(booking);

            // --- 🔥 GỬI EMAIL THÔNG BÁO TỰ ĐỘNG ---
            // Chạy ngầm để không làm chậm phản hồi API
            sendBookingEmail(booking).catch(err => console.error("Email delivery failed:", err));

            return res.json({ message: "Payment validated. Confirmation email dispatched." });
        } catch (error) {
            return res.status(500).json({ message: "Critical error during payment confirmation" });
        }
    };

    /**
     * 3. TẠO ĐẶT PHÒNG TRỰC TIẾP (WALK-IN)
     * Tự động gửi email ngay sau khi khởi tạo thành công
     */
    static createWalkIn = async (req: Request, res: Response) => {
        const { customerData, bookingData } = req.body;
        const queryRunner = AppDataSource.createQueryRunner();

        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // 1. Xử lý thông tin khách hàng
            const customerRepo = queryRunner.manager.getRepository(Customer);
            let customer = await customerRepo.findOneBy({ email: customerData.email });
            if (!customer) {
                customer = customerRepo.create(customerData);
                await customerRepo.save(customer);
            }

            // 2. Khởi tạo Booking
            const bookingRepo = queryRunner.manager.getRepository(Booking);
            const newBooking = bookingRepo.create({
                ...bookingData,
                customer: customer,
                status: BookingStatus.CONFIRMED, // Walk-in mặc định là Confirmed
                bookingCode: `BK-WK-${Date.now()}`
            });

            const savedBooking = await bookingRepo.save(newBooking);

            // 3. Cập nhật trạng thái phòng sang Occupied ngay
            const roomRepo = queryRunner.manager.getRepository(Room);
            await roomRepo.update(bookingData.room.id, { status: RoomStatus.OCCUPIED });

            await queryRunner.commitTransaction();

            // --- 🔥 GỬI EMAIL THÔNG BÁO TỰ ĐỘNG ---
            // Lấy lại data đầy đủ kèm các quan hệ để Template Email không bị lỗi
            const fullBookingData = await AppDataSource.getRepository(Booking).findOne({
                where: { id: savedBooking.id },
                relations: ["customer", "room", "room.roomType", "services"]
            });

            if (fullBookingData && fullBookingData.customer.email) {
                sendBookingEmail(fullBookingData).catch(err => console.error("Walk-in email failed:", err));
            }

            return res.status(201).json(savedBooking);
        } catch (error) {
            await queryRunner.rollbackTransaction();
            return res.status(500).json({ message: "Walk-in registration protocol failed", error });
        } finally {
            await queryRunner.release();
        }
    };

    /**
     * 4. CẬP NHẬT TRẠNG THÁI PHÒNG (MAINTENANCE/CLEANING/AVAILABLE)
     */
    static updateRoomStatus = async (req: Request, res: Response) => {
        const { roomId } = req.params;
        const { status } = req.body;
        try {
            const roomRepo = AppDataSource.getRepository(Room);
            await roomRepo.update(roomId, { status });
            return res.json({ message: `Unit status updated to ${status}` });
        } catch (error) {
            return res.status(500).json({ message: "Failed to update unit status" });
        }
    };

    /**
     * 5. THỐNG KÊ DASHBOARD CHO NHÂN VIÊN
     */
    static getDashboardStats = async (req: Request, res: Response) => {
        try {
            const roomRepo = AppDataSource.getRepository(Room);
            const bookingRepo = AppDataSource.getRepository(Booking);

            const [totalRooms, occupiedRooms, pendingBookings] = await Promise.all([
                roomRepo.count(),
                roomRepo.countBy({ status: RoomStatus.OCCUPIED }),
                bookingRepo.countBy({ status: BookingStatus.PENDING })
            ]);

            return res.json({
                inventory: totalRooms,
                liveOccupancy: occupiedRooms,
                activeRequests: pendingBookings
            });
        } catch (error) {
            return res.status(500).json({ message: "Metrics retrieval failed" });
        }
    };
}
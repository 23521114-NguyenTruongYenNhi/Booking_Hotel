import { Request, Response } from "express";
import { AppDataSource } from "../database/data-source";
import { Room } from "../entities/Room";
import { Booking, BookingStatus } from "../entities/Booking";
import { MaintenanceReport } from "../entities/MaintenanceReport";
import { Customer } from "../entities/Customer";
import { Service } from '../entities/Service'; 
import { Promotion } from "../entities/Promotion"; // <--- THÊM IMPORT NÀY
import { sendBookingEmail } from "../services/emailService";
import { In } from "typeorm";

export class StaffController {
    /**
     * Retrieves all rooms for the dashboard map
     */
    static getAllRooms = async (req: Request, res: Response) => {
        try {
            const roomRepo = AppDataSource.getRepository(Room);
            const rooms = await roomRepo.find({
                relations: ["roomType"],
                order: { roomNumber: "ASC" }
            });
            return res.json({ rooms });
        } catch (error) {
            return res.status(500).json({ message: "Internal server error" });
        }
    };

    /**
     * Retrieves all reservations with full relations
     */
    static getReservations = async (req: Request, res: Response) => {
        try {
            const bookingRepo = AppDataSource.getRepository(Booking);
            const bookings = await bookingRepo.find({
                // ĐẢM BẢO LẤY ĐỦ RELATIONS ĐỂ FRONTEND HIỂN THỊ
                relations: ["room", "room.roomType", "customer", "services"], 
                order: { createdAt: "DESC" }
            });
            // TypeORM sẽ tự động trả về promoCode, discountAmount vì chúng là các cột cơ bản
            return res.json({ bookings });
        } catch (error) {
            return res.status(500).json({ message: "Internal server error" });
        }
    };

    /**
     * Update Booking: extra fees and status
     */
    static updateBooking = async (req: Request, res: Response) => {
        const { id } = req.params;
        const { status, extraFee, extraFeeNotes } = req.body;
        try {
            const bookingRepo = AppDataSource.getRepository(Booking);
            const booking = await bookingRepo.findOne({ where: { id } });

            if (!booking) return res.status(404).json({ message: "Booking not found" });

            if (status) booking.status = status;
            if (extraFee !== undefined) booking.extraFee = extraFee;
            if (extraFeeNotes !== undefined) booking.extraFeeNotes = extraFeeNotes;

            await bookingRepo.save(booking);
            return res.json({ success: true, booking });
        } catch (error) {
            return res.status(500).json({ message: "Error updating booking registry" });
        }
    };

    /**
     * Process Walk-in Registration (BẢN FIX: LƯU THÔNG TIN DISCOUNT)
     */
/**
     * Process Walk-in Registration (BẢN FIX TRIỆT ĐỂ: NHẬN DỮ LIỆU GIẢM GIÁ)
     */
    static createWalkIn = async (req: Request, res: Response) => {
        const { customerData, bookingData } = req.body;
        const queryRunner = AppDataSource.createQueryRunner();

        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const customerRepo = queryRunner.manager.getRepository(Customer);
            const bookingRepo = queryRunner.manager.getRepository(Booking);
            const serviceRepo = queryRunner.manager.getRepository(Service);

            // 1. Xử lý khách hàng
            let customer = await customerRepo.findOneBy({ email: customerData.email });
            if (customer) {
                customer.fullName = customerData.fullName;
                customer.phone = customerData.phone;
                customer.citizenId = customerData.citizenId;
                await queryRunner.manager.save(customer);
            } else {
                customer = customerRepo.create(customerData);
                await queryRunner.manager.save(customer);
            }

            // 2. Xử lý dịch vụ
            let selectedServices: Service[] = [];
            if (bookingData.selectedServices && bookingData.selectedServices.length > 0) {
                selectedServices = await serviceRepo.findBy({
                    id: In(bookingData.selectedServices)
                });
            }

            // 3. TẠO ĐƠN HÀNG VỚI DỮ LIỆU KHUYẾN MÃI (NHẬN TRỰC TIẾP TỪ FRONTEND)
            const newBooking = bookingRepo.create({
                bookingCode: `BK-WK-${Date.now()}`,
                checkInDate: bookingData.checkInDate,
                checkOutDate: bookingData.checkOutDate,
                numGuests: bookingData.numGuests,
                totalPrice: bookingData.totalPrice, // Tổng tiền cuối cùng
                paymentMethod: bookingData.paymentMethod,
                specialRequests: bookingData.specialRequests,
                source: "walk_in",
                customer: customer,
                room: { id: bookingData.roomId } as any,
                services: selectedServices,
                status: "confirmed" as any,

                // --- FIX: Gán trực tiếp từ bookingData mà Frontend gửi lên ---
               // --- PHẢI CÓ CÁC DÒNG NÀY ĐỂ LƯU VÀO DB ---
    promoCode: bookingData.promoCode,
    discountAmount: bookingData.discountAmount,
    discountValue: bookingData.discountValue,
    discountType: bookingData.discountType
            });

            const savedBooking = await queryRunner.manager.save(newBooking);

            // 4. Cập nhật trạng thái phòng
            await queryRunner.manager.update(Room, bookingData.roomId, { status: "occupied" as any });

            await queryRunner.commitTransaction();

            // 5. Gửi email xác nhận
            const fullBookingData = await AppDataSource.getRepository(Booking).findOne({
                where: { id: savedBooking.id },
                relations: ["customer", "room", "room.roomType", "services"]
            });

            if (fullBookingData) {
                sendBookingEmail(fullBookingData).catch(err => console.error("Email Dispatch Error:", err));
            }

            return res.status(201).json({ success: true, booking: savedBooking });

        } catch (error: any) {
            await queryRunner.rollbackTransaction();
            console.error("--- WALK-IN ERROR ---", error);
            return res.status(500).json({ success: false, message: error.message });
        } finally {
            await queryRunner.release();
        }
    };

    // ... (Các hàm confirmPayment, checkIn, checkOut giữ nguyên như code của bạn)
    static confirmPayment = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const bookingRepo = AppDataSource.getRepository(Booking);
        const roomRepo = AppDataSource.getRepository(Room); // 1. THÊM REPO PHÒNG
        
        const booking = await bookingRepo.findOne({
            where: { id },
            relations: ["customer", "room", "room.roomType", "services"]
        });

        if (!booking) return res.status(404).json({ message: "Booking not found" });

        // 2. Cập nhật trạng thái đơn đặt phòng
        booking.status = BookingStatus.CONFIRMED;
        await bookingRepo.save(booking);

        // 3. FIX QUAN TRỌNG: Cập nhật trạng thái phòng trong Database sang 'reserved'
        if (booking.room) {
            await roomRepo.update(booking.room.id, { status: "reserved" as any });
        }

        sendBookingEmail(booking).catch(err => console.error("Email Service Error:", err));

        return res.json({ success: true, message: "Payment validated and room status synced to RESERVED" });
    } catch (error) {
        return res.status(500).json({ message: "Payment confirmation failed" });
    }
};
    static checkIn = async (req: Request, res: Response) => {
        const { id } = req.params;
        try {
            const bookingRepo = AppDataSource.getRepository(Booking);
            const roomRepo = AppDataSource.getRepository(Room);
            const booking = await bookingRepo.findOne({ where: { id }, relations: ["room"] });

            if (!booking) return res.status(404).json({ message: "Not found" });

            booking.status = BookingStatus.CHECKED_IN;
            await bookingRepo.save(booking);

            if (booking.room) {
                await roomRepo.update(booking.room.id, { status: "occupied" as any });
            }
            return res.json({ success: true });
        } catch (e) {
            return res.status(500).json({ message: "Check-in failed" });
        }
    };

    static checkOut = async (req: Request, res: Response) => {
        const { id } = req.params;
        try {
            const bookingRepo = AppDataSource.getRepository(Booking);
            const roomRepo = AppDataSource.getRepository(Room);
            const booking = await bookingRepo.findOne({ where: { id }, relations: ["room"] });

            if (!booking) return res.status(404).json({ message: "Not found" });

            booking.status = BookingStatus.CHECKED_OUT;
            await bookingRepo.save(booking);

            if (booking.room) {
                await roomRepo.update(booking.room.id, { status: "cleaning" as any });
            }
            return res.json({ success: true });
        } catch (e) {
            return res.status(500).json({ message: "Check-out failed" });
        }
    };

    static updateRoomStatus = async (req: Request, res: Response) => {
        const { id } = req.params;
        const { status } = req.body;
        try {
            const roomRepo = AppDataSource.getRepository(Room);
            await roomRepo.update(id, { status });
            return res.json({ success: true });
        } catch (e) {
            return res.status(500).json({ message: "Room update failed" });
        }
    };
}
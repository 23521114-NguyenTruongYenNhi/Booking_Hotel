import { Request, Response } from "express";
import { AppDataSource } from "../database/data-source";
import { Room, RoomStatus } from "../entities/Room";
import { Booking, BookingStatus } from "../entities/Booking";
import { Customer } from "../entities/Customer";
import { Service } from '../entities/Service'; 
import { sendBookingEmail } from "../services/emailService";
import { In } from "typeorm";

export class StaffController {
    /**
     * Retrieves all rooms sorted numerically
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
     * Retrieves all reservations with necessary relations
     */
    static getReservations = async (req: Request, res: Response) => {
        try {
            const bookingRepo = AppDataSource.getRepository(Booking);
            const bookings = await bookingRepo.find({
                relations: ["room", "room.roomType", "customer", "services"], 
                order: { createdAt: "DESC" }
            });
            return res.json({ bookings });
        } catch (error) {
            return res.status(500).json({ message: "Internal server error" });
        }
    };

    /**
     * Updates booking metadata (extra fees and notes)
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
     * Confirms payment and locks the room as RESERVED
     */
    static confirmPayment = async (req: Request, res: Response) => {
        const { id } = req.params;
        try {
            const bookingRepo = AppDataSource.getRepository(Booking);
            const roomRepo = AppDataSource.getRepository(Room);

            const booking = await bookingRepo.findOne({
                where: { id },
                relations: ["customer", "room", "room.roomType", "services"]
            });

            if (!booking) return res.status(404).json({ message: "Booking not found" });

            // 1. Update Booking status to CONFIRMED
            await bookingRepo.update(id, { status: BookingStatus.CONFIRMED });

            // 2. Update Room status to RESERVED in Database
            if (booking.room) {
                await roomRepo.update(booking.room.id, { status: RoomStatus.RESERVED });
            }

            sendBookingEmail(booking).catch(err => console.error("Email Service Error:", err));

            return res.json({ success: true, message: "Payment confirmed and room reserved" });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ message: "Payment confirmation failed" });
        }
    };

    /**
     * Processes Walk-in registration with immediate room reservation and EMAIL dispatch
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
                Object.assign(customer, customerData);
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

            // 3. Tạo đơn hàng (Bổ sung snapshot info để emailService lấy data chính xác)
            const newBooking = bookingRepo.create({
                bookingCode: `BK-WK-${Date.now()}`,
                ...bookingData,
                customer,
                services: selectedServices,
                status: BookingStatus.CONFIRMED,
                source: "walk_in",
                room: { id: bookingData.roomId } as any,
                // Lưu snapshot để email service có data ngay cả khi relations bị lỗi
                fullName: customerData.fullName,
                email: customerData.email,
                phone: customerData.phone,
                citizenId: customerData.citizenId
            });

            const savedBooking = await queryRunner.manager.save(newBooking);

            // 4. Khóa phòng sang trạng thái RESERVED trong Database
            await queryRunner.manager.update(Room, bookingData.roomId, { status: RoomStatus.RESERVED });

            await queryRunner.commitTransaction();

            // FIX: GỬI EMAIL XÁC NHẬN CHO WALK-IN
            // Chúng ta cần nạp đầy đủ Relations (Room, RoomType, Services) để Email có đủ thông tin hiển thị
            const fullBookingData = await AppDataSource.getRepository(Booking).findOne({
                where: { id: savedBooking.id },
                relations: ["customer", "room", "room.roomType", "services"]
            });

            if (fullBookingData) {
                sendBookingEmail(fullBookingData).catch(err => console.error("Walk-in Email Dispatch Error:", err));
            }

            return res.status(201).json({ success: true, booking: savedBooking });

        } catch (error: any) {
            await queryRunner.rollbackTransaction();
            console.error("WALK-IN ERROR:", error);
            return res.status(500).json({ success: false, message: error.message });
        } finally {
            await queryRunner.release();
        }
    };

    /**
     * Finalizes Check-in: Updates room to OCCUPIED
     */
    static checkIn = async (req: Request, res: Response) => {
        const { id } = req.params;
        try {
            const bookingRepo = AppDataSource.getRepository(Booking);
            const roomRepo = AppDataSource.getRepository(Room);
            const booking = await bookingRepo.findOne({ where: { id }, relations: ["room"] });

            if (!booking) return res.status(404).json({ message: "Not found" });

            await bookingRepo.update(id, { status: BookingStatus.CHECKED_IN });

            if (booking.room) {
                await roomRepo.update(booking.room.id, { status: RoomStatus.OCCUPIED });
            }
            return res.json({ success: true });
        } catch (e) {
            return res.status(500).json({ message: "Check-in failed" });
        }
    };

    /**
     * Finalizes Check-out: Updates room to CLEANING
     */
    static checkOut = async (req: Request, res: Response) => {
        const { id } = req.params;
        try {
            const bookingRepo = AppDataSource.getRepository(Booking);
            const roomRepo = AppDataSource.getRepository(Room);
            const booking = await bookingRepo.findOne({ where: { id }, relations: ["room"] });

            if (!booking) return res.status(404).json({ message: "Not found" });

            await bookingRepo.update(id, { status: BookingStatus.CHECKED_OUT });

            if (booking.room) {
                await roomRepo.update(booking.room.id, { status: RoomStatus.CLEANING });
            }
            return res.json({ success: true });
        } catch (e) {
            return res.status(500).json({ message: "Check-out failed" });
        }
    };

    /**
     * Manual override for room status
     */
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
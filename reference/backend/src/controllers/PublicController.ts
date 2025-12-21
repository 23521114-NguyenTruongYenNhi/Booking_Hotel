import { Request, Response } from "express";
import { AppDataSource } from "../database/data-source";
import { Room } from "../entities/Room";
import { RoomType } from "../entities/RoomType";
import { Booking, BookingStatus } from "../entities/Booking";
import { Customer } from "../entities/Customer";
import { Service } from '../entities/Service';
import { Promotion } from "../entities/Promotion";
import { In, LessThan, MoreThan } from "typeorm"; 

export class PublicController {
    // 1. Search Available Rooms
    static searchRooms = async (req: Request, res: Response) => {
        const { checkIn, checkOut, numGuests } = req.query;
        try {
            const roomRepo = AppDataSource.getRepository(Room);
            const bookingRepo = AppDataSource.getRepository(Booking);

            if (!checkIn || !checkOut) {
                const rooms = await roomRepo.find({
                    where: { status: 'available' as any },
                    relations: ["roomType"],
                    order: { roomNumber: "ASC" }
                });
                return res.json(rooms);
            }

            const reservedBookings = await bookingRepo.find({
                where: {
                    status: In([BookingStatus.PENDING, BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN]),
                    checkInDate: LessThan(new Date(checkOut as string)),
                    checkOutDate: MoreThan(new Date(checkIn as string))
                },
                select: ["room"]
            });

            const busyRoomIds = reservedBookings.map(b => b.room?.id).filter(id => id !== undefined);
            const query = roomRepo.createQueryBuilder("room")
                .leftJoinAndSelect("room.roomType", "roomType")
                .where("room.status = :status", { status: 'available' });

            if (busyRoomIds.length > 0) { 
                query.andWhere("room.id NOT IN (:...busyRoomIds)", { busyRoomIds }); 
            }

            if (numGuests) { 
                query.andWhere("roomType.capacity >= :numGuests", { numGuests: Number(numGuests) }); 
            }

            const availableRooms = await query.orderBy("room.roomNumber", "ASC").getMany();
            return res.json(availableRooms);
        } catch (e: any) { 
            return res.status(500).json({ message: "Search protocol failed" }); 
        }
    };

    // 2. Get All Room Types
    static getRoomTypes = async (req: Request, res: Response) => {
        try {
            const repo = AppDataSource.getRepository(RoomType);
            return res.json(await repo.find());
        } catch (e) { 
            return res.status(500).json({ message: "Data retrieval error" }); 
        }
    };

    // 3. Validate Promotion Code
    static validatePromotion = async (req: Request, res: Response) => {
        const { code } = req.body;
        try {
            const promoRepo = AppDataSource.getRepository(Promotion);
            const now = new Date().toISOString().split('T')[0];

            const promo = await promoRepo.findOne({
                where: { code: code.toUpperCase(), isActive: true }
            });

            if (!promo) return res.status(404).json({ valid: false, message: "Promotion not found." });

            if (now < promo.startDate || now > promo.endDate) {
                return res.status(400).json({ valid: false, message: "Promotion expired." });
            }
            
            return res.json({ 
                valid: true, 
                discountValue: Number(promo.discountValue), 
                discountType: promo.discountType 
            });
        } catch (e) {
            return res.status(500).json({ message: "System error during validation" });
        }
    };

    // 4. Create New Booking (Snapshot Version)
    static createBooking = async (req: Request, res: Response) => {
        const { 
            fullName, email, phone, citizenId, roomId, 
            checkInDate, checkOutDate, numGuests, 
            note, source, selectedServices, promoCode 
        } = req.body;

        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Customer Management
            let customer = await queryRunner.manager.findOne(Customer, { where: { email } });
            if (!customer) {
                customer = queryRunner.manager.create(Customer, { fullName, email, phone, citizenId });
                await queryRunner.manager.save(customer);
            }

            // Room Validation
            const room = await queryRunner.manager.findOne(Room, { 
                where: { id: roomId },
                relations: ["roomType"]
            });
            if (!room) throw new Error("Target room unit not found.");

            // Pricing
            const start = new Date(checkInDate);
            const end = new Date(checkOutDate);
            const nights = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
            let subTotal = Number(room.roomType.basePrice) * nights;

            // Services
            let chosenServices: Service[] = [];
            if (selectedServices?.length > 0) {
                chosenServices = await queryRunner.manager.find(Service, { where: { id: In(selectedServices) } });
                subTotal += chosenServices.reduce((sum, s) => sum + Number(s.price), 0);
            }

            // Discount Logic
            let finalPrice = subTotal;
            let discountAmount = 0;
            let appliedPromoCode = null;
            let appliedDiscountValue = 0;
            let appliedDiscountType = null;

            if (promoCode) {
                const promo = await queryRunner.manager.findOne(Promotion, { 
                    where: { code: promoCode.toUpperCase(), isActive: true } 
                });
                if (promo) {
                    appliedPromoCode = promo.code;
                    appliedDiscountValue = Number(promo.discountValue);
                    appliedDiscountType = promo.discountType;
                    discountAmount = promo.discountType === 'percentage' 
                        ? (subTotal * Number(promo.discountValue) / 100) 
                        : Number(promo.discountValue);
                    finalPrice = subTotal - discountAmount;
                }
            }

            const totalWithTax = Math.max(0, finalPrice * 1.13);

            // Save Booking with Snapshot Data
            const booking = queryRunner.manager.create(Booking, {
                bookingCode: `BK-${Date.now()}`,
                customer,
                fullName, email, phone, citizenId, // Snapshot fields
                room, 
                services: chosenServices,
                checkInDate: start, 
                checkOutDate: end,
                numGuests: Number(numGuests) || 1,
                totalPrice: Math.round(totalWithTax),
                promoCode: appliedPromoCode, 
                discountAmount: Math.round(discountAmount),
                discountValue: appliedDiscountValue, 
                discountType: appliedDiscountType, 
                specialRequests: note,
                status: source === 'walk_in' ? BookingStatus.CONFIRMED : BookingStatus.PENDING,
                source: source || 'online'
            });

            await queryRunner.manager.save(booking);

            if (source === 'walk_in') { 
                await queryRunner.manager.update(Room, room.id, { status: 'occupied' as any });
            }

            await queryRunner.commitTransaction();
            return res.status(201).json(booking);

        } catch (err: any) { 
            await queryRunner.rollbackTransaction(); 
            return res.status(500).json({ message: err.message }); 
        } finally { 
            await queryRunner.release(); 
        }
    };

    // 5. Get Single Booking by Code
    static getBookingByCode = async (req: Request, res: Response) => {
        const { code } = req.params;
        try {
            const repo = AppDataSource.getRepository(Booking);
            const booking = await repo.findOne({
                where: { bookingCode: code },
                relations: ["customer", "room", "room.roomType", "services"]
            });
            if (!booking) return res.status(404).json({ message: "Reservation folio not found." });
            return res.json(booking);
        } catch (e) { 
            return res.status(500).json({ message: "Folio lookup error" }); 
        }
    };

    // 6. Get All Active Services
    static getActiveServices = async (req: Request, res: Response) => {
        try {
            const repo = AppDataSource.getRepository(Service);
            return res.json(await repo.find({ where: { isActive: true }, order: { name: "ASC" } }));
        } catch (e) { 
            return res.status(500).json({ message: "Service retrieval error" }); 
        }
    };
   // Thêm vào trong class PublicController
static getActivePromotions = async (req: Request, res: Response) => {
    try {
        const repo = AppDataSource.getRepository(Promotion);
        const now = new Date().toISOString().split('T')[0]; // Lấy ngày YYYY-MM-DD
        
        const promos = await repo.find({
            where: { isActive: true },
            order: { endDate: "ASC" }
        });

        // Lọc các mã còn hạn dùng
        const validPromos = promos.filter(p => now >= p.startDate && now <= p.endDate);

        return res.json(validPromos);
    } catch (e) {
        return res.status(500).json({ message: "Error fetching promotions" });
    }
};
    // 7. Cancel Booking
    static cancelBooking = async (req: Request, res: Response) => {
        const { id } = req.params;
        try {
            const repo = AppDataSource.getRepository(Booking);
            const booking = await repo.findOneBy({ id });
            if (!booking) return res.status(404).json({ message: "Reservation not found." });
            booking.status = BookingStatus.CANCELLED;
            await repo.save(booking);
            return res.json({ success: true, message: "Reservation voided." });
        } catch (e) { 
            return res.status(500).json({ message: "Cancellation protocol error" }); 
        }
    };
}
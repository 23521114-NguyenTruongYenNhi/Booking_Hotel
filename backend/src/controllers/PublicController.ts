import { Request, Response } from "express";
import { AppDataSource } from "../database/data-source";
import { Room } from "../entities/Room";
import { RoomType } from "../entities/RoomType";
import { Booking, BookingStatus } from "../entities/Booking";
import { Customer } from "../entities/Customer";
import { Service } from '../entities/Service';
import { Promotion } from "../entities/Promotion";
import { In, LessThan, MoreThan } from "typeorm"; 
import { LessThanOrEqual, MoreThanOrEqual } from "typeorm";

export class PublicController {
    // 1. Search Available Rooms
 // Sửa lại hàm searchRooms trong PublicController.ts
static searchRooms = async (req: Request, res: Response) => {
    const { checkIn, checkOut, numGuests } = req.query;
    try {
        const roomRepo = AppDataSource.getRepository(Room);
        const bookingRepo = AppDataSource.getRepository(Booking);

        const startSearch = checkIn ? new Date(checkIn as string) : null;
        const endSearch = checkOut ? new Date(checkOut as string) : null;

        // 1. Vẫn kiểm tra lịch bận để tránh đặt trùng (Double Booking)
        let busyRoomIds: string[] = [];
        if (startSearch && endSearch) {
            const reservedBookings = await bookingRepo.find({
                where: {
                    status: In([BookingStatus.PENDING, BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN]),
                    checkInDate: LessThan(endSearch),
                    checkOutDate: MoreThan(startSearch)
                },
                relations: ["room"]
            });
            busyRoomIds = reservedBookings.map(b => b.room?.id).filter(id => !!id) as string[];
        }

        // 2. Xây dựng Query lọc cực kỳ nghiêm ngặt
        const query = roomRepo.createQueryBuilder("room")
            .leftJoinAndSelect("room.roomType", "roomType")
            // CHỈ LẤY PHÒNG CÓ TRẠNG THÁI LÀ 'available'
            .where("room.status = :status", { status: 'available' });

        // Loại bỏ các phòng đã bị khách khác đặt trong khoảng thời gian này
        if (busyRoomIds.length > 0) {
            query.andWhere("room.id NOT IN (:...busyRoomIds)", { busyRoomIds });
        }

        // Lọc theo sức chứa (Capacity)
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

    // 4. Create New Booking (Phiên bản hoàn chỉnh: Online chờ xác nhận, Walk-in khóa phòng ngay)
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
        // 1. Quản lý thông tin khách hàng (Tìm hoặc tạo mới)
        let customer = await queryRunner.manager.findOne(Customer, { where: { email } });
        if (!customer) {
            customer = queryRunner.manager.create(Customer, { fullName, email, phone, citizenId });
            await queryRunner.manager.save(customer);
        }

        // 2. Kiểm tra thông tin phòng
        const room = await queryRunner.manager.findOne(Room, { 
            where: { id: roomId },
            relations: ["roomType"]
        });
        if (!room) throw new Error("Target room unit not found.");

        // 3. Tính toán tiền phòng theo số đêm
        const start = new Date(checkInDate);
        const end = new Date(checkOutDate);
        const nights = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
        let subTotal = Number(room.roomType.basePrice) * nights;

        // 4. Xử lý các dịch vụ đi kèm
        let chosenServices: Service[] = [];
        if (selectedServices?.length > 0) {
            chosenServices = await queryRunner.manager.find(Service, { where: { id: In(selectedServices) } });
            subTotal += chosenServices.reduce((sum, s) => sum + Number(s.price), 0);
        }

        // 5. Logic tính toán giảm giá (Promotion)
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

        // 6. Tính tổng tiền bao gồm Thuế (13%)
        const totalWithTax = Math.max(0, finalPrice * 1.13);

        // 7. Khởi tạo đối tượng Booking với dữ liệu Snapshot
        const booking = queryRunner.manager.create(Booking, {
            bookingCode: `BK-${Date.now()}`,
            customer,
            fullName, email, phone, citizenId, // Lưu thông tin khách tại thời điểm đặt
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
            // LOGIC TRẠNG THÁI: Walk-in thì Confirmed ngay, Online thì PENDING
            status: source === 'walk_in' ? BookingStatus.CONFIRMED : BookingStatus.PENDING,
            source: source || 'online'
        });

        // 8. Lưu đơn đặt phòng vào cơ sở dữ liệu
        await queryRunner.manager.save(booking);

        // 9. LOGIC CẬP NHẬT TRẠNG THÁI PHÒNG (Room Status)
        if (source === 'walk_in') { 
            // Khách trực tiếp: Khóa phòng sang trạng thái 'reserved' (Màu vàng trên sơ đồ) ngay lập tức
            await queryRunner.manager.update(Room, room.id, { status: 'reserved' as any });
        } 
        // Lưu ý: Với Online, phòng vẫn giữ 'available' cho đến khi nhân viên xác nhận thanh toán

        await queryRunner.commitTransaction();
        return res.status(201).json(booking);

    } catch (err: any) { 
        // Hoàn tác nếu có lỗi xảy ra trong quá trình giao dịch
        await queryRunner.rollbackTransaction(); 
        return res.status(500).json({ message: err.message }); 
    } finally { 
        // Giải phóng kết nối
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
        const today = new Date(); // Sử dụng đối tượng Date thực tế

        const validPromos = await repo.find({
            where: {
                isActive: true,
                startDate: LessThanOrEqual(today), // Ngày bắt đầu <= hôm nay
                endDate: MoreThanOrEqual(today)    // Ngày kết thúc >= hôm nay
            },
            order: { endDate: "ASC" }
        });

        return res.json(validPromos);
    } catch (e) {
        return res.status(500).json({ message: "Error fetching promotions" });
    }
};
    // 7. Cancel Booking
   // Sửa lại hàm này trong PublicController.ts
static cancelBooking = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const bookingRepo = AppDataSource.getRepository(Booking);
        const roomRepo = AppDataSource.getRepository(Room);

        // Phải lấy relations "room" để biết đơn này của phòng nào
        const booking = await bookingRepo.findOne({ 
            where: { id }, 
            relations: ["room"] 
        });
        
        if (!booking) return res.status(404).json({ message: "Reservation not found." });

        booking.status = BookingStatus.CANCELLED;
        await bookingRepo.save(booking);

        // CẬP NHẬT TRẠNG THÁI PHÒNG VỀ AVAILABLE
        if (booking.room) {
            await roomRepo.update(booking.room.id, { status: 'available' as any });
        }

        return res.json({ success: true, message: "Reservation cancelled and room released." });
    } catch (e) { 
        return res.status(500).json({ message: "Cancellation protocol error" }); 
    }
};
}
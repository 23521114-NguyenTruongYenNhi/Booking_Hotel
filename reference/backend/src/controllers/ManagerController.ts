import { Request, Response } from "express";
import { AppDataSource } from "../database/data-source";
import { User } from "../entities/User";
import { RoomType } from "../entities/RoomType";
import { Promotion } from "../entities/Promotion";
import { PriceHistory } from "../entities/PriceHistory"; // Đảm bảo đã có entity này
import { WorkSchedule } from "../entities/WorkSchedule";
import * as bcrypt from "bcryptjs";
import { sendWeeklyScheduleEmail } from "../services/emailService";

export class ManagerController {

    // ==========================================
    // 1. STAFF MANAGEMENT
    // ==========================================
    static getAllStaff = async (req: Request, res: Response) => {
        try {
            const userRepo = AppDataSource.getRepository(User);
            const staff = await userRepo.find({ order: { fullName: "ASC" } });
            return res.json(staff);
        } catch (error) {
            return res.status(500).json({ message: "Error fetching staff" });
        }
    };

    static createStaff = async (req: Request, res: Response) => {
        try {
            const { fullName, email, phone, role } = req.body;
            const userRepo = AppDataSource.getRepository(User);
            const existing = await userRepo.findOneBy({ email });
            if (existing) return res.status(400).json({ message: "Email already exists" });

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash("123", salt);

            const newStaff = userRepo.create({
                fullName, email, phone, role,
                password_hash: hashedPassword,
                isActive: true
            });
            await userRepo.save(newStaff);
            return res.status(201).json({ message: "Staff created successfully" });
        } catch (error) {
            return res.status(500).json({ message: "Error creating staff" });
        }
    };

    static updateStaff = async (req: Request, res: Response) => {
        const { id } = req.params;
        const { fullName, phone, role } = req.body;
        try {
            const userRepo = AppDataSource.getRepository(User);
            const staff = await userRepo.findOneBy({ id });
            if (!staff) return res.status(404).json({ message: "Staff not found" });

            staff.fullName = fullName || staff.fullName;
            staff.phone = phone || staff.phone;
            staff.role = role || staff.role;

            await userRepo.save(staff);
            return res.json({ message: "Staff updated", staff });
        } catch (e) {
            return res.status(500).json({ message: "Error updating staff" });
        }
    };

    static deleteStaff = async (req: Request, res: Response) => {
        const { id } = req.params;
        try {
            await AppDataSource.getRepository(User).delete(id);
            return res.json({ message: "Staff deleted" });
        } catch (e) {
            return res.status(500).json({ message: "Error deleting staff" });
        }
    };

    // ==========================================
    // 2. PRICING MANAGEMENT
    // ==========================================
    static updateRoomPrice = async (req: Request, res: Response) => {
        const { typeId } = req.params;
        const { price } = req.body;
        const user = (req as any).user;

        const roomTypeRepo = AppDataSource.getRepository(RoomType);
        const priceHistoryRepo = AppDataSource.getRepository(PriceHistory);

        try {
            const roomType = await roomTypeRepo.findOneBy({ id: typeId });
            if (!roomType) return res.status(404).json({ message: "Room type not found" });

            const oldPrice = roomType.basePrice;
            roomType.basePrice = price;
            await roomTypeRepo.save(roomType);

            const historyEntry = priceHistoryRepo.create({
                roomType: roomType,
                roomTypeName: roomType.name,
                oldPrice: oldPrice,
                newPrice: price,
                updatedBy: user ? user.fullName : "Manager"
            });
            await priceHistoryRepo.save(historyEntry);

            return res.json({ message: "Price updated and logged successfully" });
        } catch (error) {
            return res.status(500).json({ message: "Internal server error" });
        }
    };

    static getPriceHistory = async (req: Request, res: Response) => {
        try {
            const repo = AppDataSource.getRepository(PriceHistory);
            const history = await repo.find({
                order: { createdAt: "DESC" },
                take: 20
            });
            return res.json({ history });
        } catch (error) {
            return res.status(500).json({ message: "Error fetching history" });
        }
    };

    // ==========================================
    // 3. PROMOTIONS
    // ==========================================
    static getPromotions = async (req: Request, res: Response) => {
        try {
            const repo = AppDataSource.getRepository(Promotion);
            const promos = await repo.find({ order: { createdAt: "DESC" } });
            return res.json(promos);
        } catch (e) {
            return res.status(500).json({ message: "Error fetching promotions" });
        }
    };

    static createPromotion = async (req: Request, res: Response) => {
        try {
            const repo = AppDataSource.getRepository(Promotion);
            const { code, description, discountPercent, startDate, endDate } = req.body;
            const existing = await repo.findOneBy({ code });
            if (existing) return res.status(400).json({ message: "Code exists" });

            const promo = repo.create({
                code, name: code, description,
                discountValue: discountPercent,
                discountType: 'percentage',
                startDate, endDate, isActive: true
            });
            await repo.save(promo);
            return res.json(promo);
        } catch (e) {
            return res.status(500).json({ message: "Error creating promotion" });
        }
    };

    static deletePromotion = async (req: Request, res: Response) => {
        try {
            await AppDataSource.getRepository(Promotion).delete(req.params.id);
            return res.json({ success: true });
        } catch (e) {
            return res.status(500).json({ message: "Error deleting promotion" });
        }
    };

    // ==========================================
    // 4. WORK SCHEDULE
    // ==========================================
    static getSchedule = async (req: Request, res: Response) => {
        try {
            const repo = AppDataSource.getRepository(WorkSchedule);
            const schedules = await repo.find({
                relations: ["user"],
                order: { shiftDate: "ASC" }
            });
            const formatted = schedules.map(s => ({
                id: s.id,
                staffName: s.user ? s.user.fullName : "Unknown Staff",
                date: s.shiftDate,
                shift: `${s.shiftStart.toString().slice(0, 5)} - ${s.shiftEnd.toString().slice(0, 5)}`,
                status: "Scheduled"
            }));
            return res.json(formatted);
        } catch (e) {
            return res.status(500).json({ message: "Error fetching schedule" });
        }
    };

    static assignSchedule = async (req: Request, res: Response) => {
        try {
            const { staffName, date, shift } = req.body;
            let start = "08:00", end = "17:00";
            if (shift.includes("Morning")) { start = "06:00"; end = "14:00"; }
            else if (shift.includes("Afternoon")) { start = "14:00"; end = "22:00"; }
            else if (shift.includes("Night")) { start = "22:00"; end = "06:00"; }

            const userRepo = AppDataSource.getRepository(User);
            const user = await userRepo.findOneBy({ fullName: staffName });
            if (!user) return res.status(404).json({ message: "Staff not found" });

            const scheduleRepo = AppDataSource.getRepository(WorkSchedule);
            const newSchedule = scheduleRepo.create({
                user: user, shiftDate: date, shiftStart: start, shiftEnd: end
            });
            await scheduleRepo.save(newSchedule);
            return res.json({ success: true });
        } catch (e) {
            return res.status(500).json({ message: "Error assigning schedule" });
        }
    };

    static sendWeeklySchedule = async (req: Request, res: Response) => {
        const { weekStart, schedules } = req.body;
        try {
            const userRepo = AppDataSource.getRepository(User);
            const staffNames = Array.from(new Set(schedules.map((s: any) => s.staffName)));

            for (const name of staffNames) {
                const user = await userRepo.findOneBy({ fullName: name as string });
                if (user && user.email) {
                    const userShifts = schedules.filter((s: any) => s.staffName === name);
                    await sendWeeklyScheduleEmail(user.email, user.fullName, weekStart, userShifts);
                }
            }
            return res.json({ success: true, message: "Emails dispatched." });
        } catch (error) {
            return res.status(500).json({ message: "Email failed." });
        }
    };

    // ==========================================
    // 5. REPORTS
    // ==========================================
    static getRevenueReport = async (req: Request, res: Response) => {
        const data = [
            { name: 'Mon', revenue: 4500000, bookings: 5 },
            { name: 'Tue', revenue: 3200000, bookings: 3 },
            { name: 'Wed', revenue: 2800000, bookings: 3 },
            { name: 'Thu', revenue: 5100000, bookings: 6 },
            { name: 'Fri', revenue: 4800000, bookings: 5 },
            { name: 'Sat', revenue: 9500000, bookings: 12 },
            { name: 'Sun', revenue: 8200000, bookings: 10 },
        ];
        return res.json(data);
    };
}
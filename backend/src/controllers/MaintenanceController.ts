import { Request, Response } from "express";
import { AppDataSource } from "../database/data-source";
import { MaintenanceReport } from "../entities/MaintenanceReport";
import { Room } from "../entities/Room";

export class MaintenanceController {
   // MaintenanceController.ts
static getAllReports = async (req: Request, res: Response) => {
    try {
        const maintenanceRepo = AppDataSource.getRepository(MaintenanceReport);
        const reports = await maintenanceRepo.find({
            relations: ["room"],
            order: { reportedAt: "DESC" }, // Hiện cái mới nhất lên đầu
            take: 20 // Lấy 20 cái gần nhất để không bị mất tiêu ngay lập tức
        });
        return res.json(reports);
    } catch (error) {
        return res.status(500).json({ message: "Lỗi lấy danh sách" });
    }
};

    /**
     * Creates a new technical report and locks the room for maintenance
     */
    static createReport = async (req: Request, res: Response) => {
        const { roomId, description, priority } = req.body;
        try {
            const roomRepo = AppDataSource.getRepository(Room);
            const room = await roomRepo.findOneBy({ id: roomId });
            if (!room) return res.status(404).json({ message: "Unit not found" });

            const repo = AppDataSource.getRepository(MaintenanceReport);
            const report = repo.create({
                room,
                issueDescription: description,
                priority: priority || 'medium',
                status: 'pending'
            });
            await repo.save(report);

            // Automatically lock room status
            room.status = 'maintenance' as any;
            await roomRepo.save(room);

            return res.status(201).json(report);
        } catch (e) {
            return res.status(500).json({ message: "Failed to initiate maintenance protocol" });
        }
    };

    /**
     * Resolves a technical issue and unlocks the room to 'available' status
     */
    static resolveReport = async (req: Request, res: Response) => {
        const { id } = req.params;
        const { roomId } = req.body;
        try {
            await AppDataSource.getRepository(MaintenanceReport).update(id, { status: 'resolved' });
            
            // Revert room status to available
            if (roomId) {
                await AppDataSource.getRepository(Room).update(roomId, { status: 'available' as any });
            }
            
            return res.json({ success: true });
        } catch (e) {
            return res.status(500).json({ message: "Error resolving technical report" });
        }
    };
}
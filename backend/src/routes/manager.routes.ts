import { Router } from "express";
import { ManagerController } from "../controllers/ManagerController";
const router = Router();

// --- 1. Staff Management ---
router.get("/staff", ManagerController.getAllStaff);
router.post("/staff", ManagerController.createStaff);
router.put("/staff/:id", ManagerController.updateStaff);
router.delete("/staff/:id", ManagerController.deleteStaff);

// --- 2. Strategic Pricing ---
router.put("/pricing/:typeId", ManagerController.updateRoomPrice); 

router.get('/pricing/history', ManagerController.getPriceHistory);

// --- 3. Marketing & Promotions ---
router.get("/promotions", ManagerController.getPromotions);
router.post("/promotions", ManagerController.createPromotion);
router.delete("/promotions/:id", ManagerController.deletePromotion);

// --- 4. Work Rosters & Scheduling ---
 
router.get("/schedule", ManagerController.getSchedule);
router.post("/schedule", ManagerController.assignSchedule);
router.post("/schedule/send-email", ManagerController.sendWeeklySchedule);

// --- 5. Executive Reports ---
router.get("/reports/revenue", ManagerController.getRevenueReport);

export default router;
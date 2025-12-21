import { Router } from "express";
// FIX 1: Chỉ import Class ManagerController. 
// Đảm bảo đường dẫn file chính xác (ví dụ: ../controllers/manager.controller)
import { ManagerController } from "../controllers/ManagerController";
const router = Router();

// --- 1. Staff Management ---
router.get("/staff", ManagerController.getAllStaff);
router.post("/staff", ManagerController.createStaff);
router.put("/staff/:id", ManagerController.updateStaff);
router.delete("/staff/:id", ManagerController.deleteStaff);

// --- 2. Strategic Pricing ---
// FIX 2: Đổi :id thành :typeId để khớp với logic trong Controller bạn đã viết
router.put("/pricing/:typeId", ManagerController.updateRoomPrice); 

// FIX 3: Viết hoa chữ M trong ManagerController để khớp với lệnh import ở đầu file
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
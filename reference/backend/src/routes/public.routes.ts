import { Router } from "express";
import { PublicController } from "../controllers/PublicController";

const router = Router();

router.get("/rooms/search", PublicController.searchRooms);
router.get("/room-types", PublicController.getRoomTypes);
router.post("/bookings", PublicController.createBooking);

// ĐĂNG KÝ CÁC ROUTE MỚI ĐỂ FIX 404
router.get("/bookings/code/:code", PublicController.getBookingByCode);
router.post("/bookings/:id/cancel", PublicController.cancelBooking);
// Sửa dòng 13 (dòng bị lỗi) từ serviceController thành PublicController
router.get('/services', PublicController.getActiveServices);
router.post('/promotions/validate', PublicController.validatePromotion);
router.get("/promotions", PublicController.getActivePromotions);
export default router;
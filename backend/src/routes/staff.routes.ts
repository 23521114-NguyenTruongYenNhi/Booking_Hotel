import { Router } from "express";
import { StaffController } from "../controllers/StaffController";
import { MaintenanceController } from "../controllers/MaintenanceController";

const router = Router();

// --- ROOMS ---
router.get("/rooms", StaffController.getAllRooms);
router.patch("/rooms/:id/status", StaffController.updateRoomStatus);

// --- RESERVATIONS ---
router.get("/reservations", StaffController.getReservations);
router.post("/reservations/walkin", StaffController.createWalkIn);
router.post("/reservations/:id/confirm-payment", StaffController.confirmPayment);
router.patch("/reservations/:id", StaffController.updateBooking); 

// --- ACTIONS ---
router.post("/reservations/:id/checkin", StaffController.checkIn);
router.post("/reservations/:id/checkout", StaffController.checkOut);

// --- MAINTENANCE ---
router.get("/maintenance", MaintenanceController.getAllReports);
router.patch("/maintenance/:id/resolve", MaintenanceController.resolveReport);
router.post("/maintenance", MaintenanceController.createReport);

export default router;
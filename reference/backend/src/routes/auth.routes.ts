import { Router } from "express";
import { AuthController } from "../controllers/AuthController";

const router = Router();

router.post("/login", AuthController.login);
router.post("/register", AuthController.register);

// Dòng này chính là nguyên nhân lỗi nếu AuthController.getProfile bị thiếu:
router.get("/profile", AuthController.getProfile);

export default router;
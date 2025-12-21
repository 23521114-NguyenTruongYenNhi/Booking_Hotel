import "reflect-metadata";
import nodemailer from 'nodemailer';
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { AppDataSource } from "./database/data-source";

// --- IMPORT ENTITIES & ROUTES ---
import { User } from "./entities/User";
import * as bcrypt from "bcryptjs";
import authRoutes from "./routes/auth.routes";
import publicRoutes from "./routes/public.routes";
import staffRoutes from "./routes/staff.routes"; // Dùng một cái tên duy nhất
import managerRoutes from "./routes/manager.routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// --- ĐĂNG KÝ ROUTES ---
app.use("/api/auth", authRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/manager", managerRoutes);


// Kiểm tra kết nối Email khi start server
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

transporter.verify((error, success) => {
    if (error) {
        console.log("❌ Email Service Error: Please check your EMAIL_PASS in .env", error);
    } else {
        console.log("✅ Email Service is ready to send messages");
    }
});

// --- KẾT NỐI DATABASE & KHỞI ĐỘNG SERVER ---
AppDataSource.initialize()
    .then(async () => {
        console.log("=================================");
        console.log(`✨ Server is running on port ${PORT}`);
        console.log("🔗 Database: Connected to Neon PostgreSQL");

        app.listen(PORT, () => {
            console.log("🚀 API is ready to accept requests!");
        });
    })
    .catch((error) => {
        console.error("❌ Database connection failed:", error);
    });
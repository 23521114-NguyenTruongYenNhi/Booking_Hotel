import "reflect-metadata";
import { DataSource } from "typeorm";
import * as dotenv from "dotenv";

// Import các Entity Cũ
import { User } from "../entities/User";
import { Customer } from "../entities/Customer";
import { Room } from "../entities/Room";
import { RoomType } from "../entities/RoomType";
import { Booking } from "../entities/Booking";
import { Payment } from "../entities/Payment";
import { PriceHistory } from "../entities/PriceHistory";

// Import các Entity MỚI (Vừa tạo ở bước trước)
import { Promotion } from "../entities/Promotion";
import { WorkSchedule } from "../entities/WorkSchedule";
import { Service } from "../entities/Service";
import { ServiceRequest } from "../entities/ServiceRequest";
import { MaintenanceReport } from "../entities/MaintenanceReport";
dotenv.config();

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "ep-green-recipe-a1104866.ap-southeast-1.aws.neon.tech",
    port: parseInt(process.env.DB_PORT || "5432"),
    username: process.env.DB_USER || "neondb_owner",
    password: process.env.DB_PASSWORD || "npg_1r8RbGsZwMPO",
    database: process.env.DB_NAME || "neondb",
    ssl: { rejectUnauthorized: false }, // Bắt buộc với Neon DB
    synchronize: true, // Quan trọng: Để tự động tạo bảng Promotion, Schedule...
    logging: false,
    entities: [
        User,
        Customer,
        Room,
        RoomType,
        Booking,
        Payment,
        // Các entity mới thêm vào:
        Promotion,
        WorkSchedule,
        Service,
        ServiceRequest,
        MaintenanceReport, 
        PriceHistory
    ],
    subscribers: [],
    migrations: [],
});
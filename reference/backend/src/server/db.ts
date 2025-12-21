// src/server/db.ts
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: true // QUAN TRỌNG: Neon bắt buộc phải có dòng này
});

// Hàm helper để chạy query gọn hơn
export const query = (text: string, params?: any[]) => pool.query(text, params);
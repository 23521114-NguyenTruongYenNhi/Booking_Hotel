import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

@Entity("room_types")
export class RoomType {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ unique: true })
    name: string;

    @Column({ type: "text", nullable: true })
    description: string;

    // --- Cập nhật: Tiền Việt (VND) không dùng số lẻ, giới hạn lên hàng tỷ ---
    @Column({ name: "base_price", type: "decimal", precision: 15, scale: 0 })
    basePrice: number;

    @Column()
    capacity: number;

    // Diện tích phòng có thể giữ số lẻ (ví dụ: 25.5 m2)
    @Column({ name: "size_sqm", type: "decimal", precision: 6, scale: 2, nullable: true })
    sizeSqm: number;

    @Column({ type: "jsonb", default: [] })
    amenities: string[];

    @Column({ type: "jsonb", default: [] })
    images: string[];

    @CreateDateColumn({ name: "created_at" })
    createdAt: Date;

    @UpdateDateColumn({ name: "updated_at" })
    updatedAt: Date;
}
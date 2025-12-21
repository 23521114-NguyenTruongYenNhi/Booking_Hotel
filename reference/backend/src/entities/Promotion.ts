import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

@Entity("promotions")
export class Promotion {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ unique: true })
    code: string;

    @Column()
    name: string;

    @Column({ type: "text", nullable: true })
    description: string;

    @Column({ name: "discount_type", default: "percentage" }) // 'percentage' | 'fixed'
    discountType: string;

    // --- Cập nhật: Tăng độ chính xác và bỏ số thập phân cho tiền Việt ---
    @Column({ name: "discount_value", type: "decimal", precision: 15, scale: 0 })
    discountValue: number;

    @Column({ name: "start_date", type: "date" })
    startDate: string;

    @Column({ name: "end_date", type: "date" })
    endDate: string;

    @Column({ name: "is_active", default: true })
    isActive: boolean;

    @CreateDateColumn({ name: "created_at" })
    createdAt: Date;

    @UpdateDateColumn({ name: "updated_at" })
    updatedAt: Date;
}
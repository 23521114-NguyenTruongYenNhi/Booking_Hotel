import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

@Entity("users")
export class User {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ unique: true })
    email: string;

    @Column({ select: false }) // Không trả về password khi query thường
    password_hash: string;

    @Column({ name: "full_name" })
    fullName: string;

    @Column({ nullable: true })
    phone: string;

    @Column({ default: "staff" }) // 'staff' | 'manager'
    role: string;

    @Column({ name: "is_active", default: true })
    isActive: boolean;

    @Column({ name: "last_login", type: "timestamp", nullable: true })
    lastLogin: Date;

    @CreateDateColumn({ name: "created_at" })
    createdAt: Date;

    @UpdateDateColumn({ name: "updated_at" })
    updatedAt: Date;
}
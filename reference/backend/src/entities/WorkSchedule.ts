import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm";
import { User } from "./User";

@Entity("work_schedules")
export class WorkSchedule {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ name: "user_id" })
    userId: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: "user_id" })
    user: User;

    @Column({ name: "shift_date", type: "date" })
    shiftDate: string;

    @Column({ name: "shift_start", type: "time" })
    shiftStart: string;

    @Column({ name: "shift_end", type: "time" })
    shiftEnd: string;

    @Column({ type: "text", nullable: true })
    notes: string;

    @CreateDateColumn({ name: "created_at" })
    createdAt: Date;
}
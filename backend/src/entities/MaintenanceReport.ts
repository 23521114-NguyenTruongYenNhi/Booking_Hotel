import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Room } from './Room';
import { User } from './User';

@Entity('maintenance_reports')
export class MaintenanceReport {
    @PrimaryGeneratedColumn('uuid')
    id: string;
    // THÊM liên kết tới User
    @ManyToOne(() => User)
    @JoinColumn({ name: 'reported_by' }) // Tạo khóa ngoại nối sang bảng Users
    reporter: User;

    @Column({ name: 'reported_by', nullable: true })
    reportedBy: string;

    @ManyToOne(() => Room)
    @JoinColumn({ name: 'room_id' })
    room: Room;

    @Column({ name: 'issue_description', type: 'text' })
    issueDescription: string;

    @Column({ type: 'enum', enum: ['low', 'medium', 'high'], default: 'medium' })
    priority: string;

    @Column({ default: 'pending' })
    status: string;

    @CreateDateColumn({ name: 'reported_at' })
    reportedAt: Date;
}
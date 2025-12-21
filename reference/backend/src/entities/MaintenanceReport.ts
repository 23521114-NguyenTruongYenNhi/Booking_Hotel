import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Room } from './Room';

@Entity('maintenance_reports')
export class MaintenanceReport {
    @PrimaryGeneratedColumn('uuid')
    id: string;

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
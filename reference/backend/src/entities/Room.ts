import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { RoomType } from './RoomType';

export enum RoomStatus {
    AVAILABLE = 'available',
    OCCUPIED = 'occupied',
    MAINTENANCE = 'maintenance',
    CLEANING = 'cleaning'
}

@Entity('rooms')
export class Room {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'room_number', unique: true })
    roomNumber: string;

    @Column({ name: 'room_type_id' })
    roomTypeId: string;

    @ManyToOne(() => RoomType)
    @JoinColumn({ name: 'room_type_id' })
    roomType: RoomType;

    @Column()
    floor: number;

    @Column({
        type: 'enum',
        enum: RoomStatus,
        default: RoomStatus.AVAILABLE
    })
    status: RoomStatus;

    @Column({ nullable: true, type: 'text' })
    notes: string;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}

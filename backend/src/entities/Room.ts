import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { RoomType } from './RoomType';

// Sửa enum RoomStatus trong file src/entities/Room.ts
export enum RoomStatus {
    AVAILABLE = 'available',
    OCCUPIED = 'occupied',
    MAINTENANCE = 'maintenance',
    CLEANING = 'cleaning',
    RESERVED = 'reserved'
}
@Entity('rooms')
export class Room {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'room_number', unique: true, length: 20 })
    roomNumber: string;

    // Ràng buộc với RoomType để lấy giá basePrice đã cập nhật ở trên
    @ManyToOne(() => RoomType)
    @JoinColumn({ name: 'room_type_id' })
    roomType: RoomType;

    @Column()
    floor: number;

   @Column({
        type: 'enum',
        enum: RoomStatus,
        enumName: 'room_status',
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
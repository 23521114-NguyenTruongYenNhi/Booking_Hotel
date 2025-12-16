import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('room_types')
export class RoomType {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true })
    name: string;

    @Column({ nullable: true, type: 'text' })
    description: string;

    @Column({ name: 'base_price', type: 'decimal', precision: 10, scale: 2 })
    basePrice: number;

    @Column()
    capacity: number;

    @Column({ name: 'size_sqm', nullable: true, type: 'decimal', precision: 6, scale: 2 })
    sizeSqm: number;

    @Column({ type: 'jsonb', default: [] })
    amenities: string[];

    @Column({ type: 'jsonb', default: [] })
    images: string[];

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
 
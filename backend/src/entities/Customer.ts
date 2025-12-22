import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Booking } from './Booking';

@Entity('customers')
export class Customer {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'full_name', nullable: true })
    fullName: string;

    @Column({ unique: true })
    email: string;

    @Column()
    phone: string;

    @Column({ name: 'citizen_id', nullable: true })
    citizenId: string;

    @OneToMany(() => Booking, (booking) => booking.customer)
    bookings: Booking[];

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Customer } from './Customer';
import { Room } from './Room';
import { User } from './User';

export enum BookingStatus {
    PENDING = 'pending',
    CONFIRMED = 'confirmed',
    CHECKED_IN = 'checked_in',
    CHECKED_OUT = 'checked_out',
    CANCELLED = 'cancelled'
}

@Entity('bookings')
export class Booking {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'booking_code', unique: true })
    bookingCode: string;

    @Column({ name: 'customer_id' })
    customerId: string;

    @ManyToOne(() => Customer)
    @JoinColumn({ name: 'customer_id' })
    customer: Customer;

    @Column({ name: 'room_id' })
    roomId: string;

    @ManyToOne(() => Room)
    @JoinColumn({ name: 'room_id' })
    room: Room;

    @Column({ name: 'check_in_date', type: 'date' })
    checkInDate: Date;

    @Column({ name: 'check_out_date', type: 'date' })
    checkOutDate: Date;

    @Column({ name: 'num_guests', default: 1 })
    numGuests: number;

    @Column({
        type: 'enum',
        enum: BookingStatus,
        default: BookingStatus.PENDING
    })
    status: BookingStatus;

    @Column({ name: 'total_price', type: 'decimal', precision: 10, scale: 2 })
    totalPrice: number;

    @Column({ name: 'special_requests', nullable: true, type: 'text' })
    specialRequests: string;

    @Column({ name: 'created_by_user_id', nullable: true })
    createdByUserId: string;

    @ManyToOne(() => User, { nullable: true })
    @JoinColumn({ name: 'created_by_user_id' })
    createdBy: User;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    @Column({ name: 'checked_in_at', nullable: true })
    checkedInAt: Date;

    @Column({ name: 'checked_out_at', nullable: true })
    checkedOutAt: Date;

    @Column({ name: 'cancelled_at', nullable: true })
    cancelledAt: Date;

    @Column({ name: 'cancellation_reason', nullable: true, type: 'text' })
    cancellationReason: string;
}

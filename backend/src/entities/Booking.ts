import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, ManyToMany, JoinTable } from 'typeorm';
import { Customer } from './Customer';
import { Room } from './Room';
import { Service } from './Service'; 
import { Promotion } from './Promotion'; 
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

    // --- FIX: SNAPSHOT FIELDS FOR ACCURATE GUEST INFO ---
    @Column({ name: 'full_name', nullable: true })
    fullName: string; 

    @Column({ nullable: true })
    email: string;

    @Column({ nullable: true })
    phone: string;

    @Column({ name: 'citizen_id', nullable: true })
    citizenId: string;
    // ---------------------------------------------------

    @ManyToOne(() => Customer)
    @JoinColumn({ name: 'customer_id' })
    customer: Customer;

    // Thêm dòng này ngay trên quan hệ @ManyToOne
    @Column({ name: 'room_id', nullable: true })
    roomId: string; // Khai báo rõ ràng thuộc tính roomId

    @ManyToOne(() => Room)
    @JoinColumn({ name: 'room_id' })
    room: Room;

    @Column({ name: 'num_guests', type: 'int', default: 1 })
    numGuests: number;

    @ManyToMany(() => Service)
    @JoinTable({
        name: "booking_services",
        joinColumn: { name: "booking_id", referencedColumnName: "id" },
        inverseJoinColumn: { name: "service_id", referencedColumnName: "id" }
    })
    services: Service[]; 

 @ManyToOne(() => Promotion)
@JoinColumn({ name: 'promotion_id' }) 
promotion: Promotion;
    @Column({ name: 'discount_amount', type: 'decimal', precision: 15, scale: 0, default: 0 })
    discountAmount: number;

    @Column({ name: 'discount_value', type: 'decimal', precision: 15, scale: 0, nullable: true })
    discountValue: number;

    @Column({ name: 'discount_type', nullable: true })
    discountType: string;

    @Column({ name: 'special_requests', nullable: true, type: 'text' })
    specialRequests: string;

    @Column({ name: 'check_in_date', type: 'date' })
    checkInDate: Date;

    @Column({ name: 'check_out_date', type: 'date' })
    checkOutDate: Date;

    @Column({ type: 'enum', enum: BookingStatus, default: BookingStatus.PENDING })
    status: BookingStatus;

    @Column({ name: 'total_price', type: 'decimal', precision: 15, scale: 0 })
    totalPrice: number;

    @Column({ name: 'extra_fee', type: 'decimal', precision: 15, scale: 0, default: 0 })
    extraFee: number;

    @Column({ name: 'source', default: 'online' })
    source: string;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
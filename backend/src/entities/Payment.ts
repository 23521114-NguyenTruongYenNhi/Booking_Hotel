import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Booking } from './Booking';

export enum PaymentStatus {
    PENDING = 'pending',
    COMPLETED = 'completed',
    FAILED = 'failed',
    REFUNDED = 'refunded'
}

export enum PaymentMethod {
    ONLINE = 'online',
    CASH = 'cash',
    CARD = 'card',
    TRANSFER = 'transfer' // Thêm 'transfer' để khớp với logic ReservationsPage
}

@Entity('payments')
export class Payment {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'booking_id' })
    bookingId: string;

    @ManyToOne(() => Booking)
    @JoinColumn({ name: 'booking_id' })
    booking: Booking;

    // --- Cập nhật: Tiền thanh toán chuẩn VND ---
    @Column({ type: 'decimal', precision: 15, scale: 0 })
    amount: number;

    @Column({
        name: 'payment_method',
        type: 'enum',
        enum: PaymentMethod
    })
    paymentMethod: PaymentMethod;

    @Column({
        type: 'enum',
        enum: PaymentStatus,
        default: PaymentStatus.PENDING
    })
    status: PaymentStatus;

    @Column({ name: 'transaction_id', nullable: true })
    transactionId: string;

    @Column({ name: 'payment_gateway', nullable: true })
    paymentGateway: string;

    @Column({ name: 'payment_date', nullable: true })
    paymentDate: Date;

    // --- Cập nhật: Tiền hoàn trả chuẩn VND ---
    @Column({ name: 'refund_amount', type: 'decimal', precision: 15, scale: 0, default: 0 })
    refundAmount: number;

    @Column({ name: 'refund_date', nullable: true })
    refundDate: Date;

    @Column({ nullable: true, type: 'text' })
    notes: string;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
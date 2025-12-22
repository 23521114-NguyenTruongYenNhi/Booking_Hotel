import { Entity, ManyToOne, JoinColumn, PrimaryColumn } from 'typeorm';
import { Booking } from './Booking';
import { Service } from './Service';

@Entity('booking_services')
export class BookingService {
    // Khóa chính kết hợp (Composite Primary Key)
    @PrimaryColumn({ name: 'booking_id', type: 'uuid' })
    bookingId: string;

    @PrimaryColumn({ name: 'service_id', type: 'uuid' })
    serviceId: string;

    // Thiết lập quan hệ ManyToOne khớp với các Foreign Key
    @ManyToOne(() => Booking, (booking) => booking.bookingServices, {
        onDelete: 'CASCADE', // Khớp với ON DELETE CASCADE của bạn
        onUpdate: 'CASCADE'  // Khớp với ON UPDATE CASCADE của bạn
    })
    @JoinColumn({ name: 'booking_id' })
    booking: Booking;

    @ManyToOne(() => Service, {
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    })
    @JoinColumn({ name: 'service_id' })
    service: Service;
}
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { RoomType } from "./RoomType";

@Entity("price_history")
export class PriceHistory {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    // Liên kết với loại phòng bị thay đổi giá
    @ManyToOne(() => RoomType)
    @JoinColumn({ name: "room_type_id" })
    roomType: RoomType;

    // Lưu tên loại phòng tại thời điểm đó (để hiển thị nhanh)
    @Column({ name: "room_type_name" })
    roomTypeName: string;

    // Giá cũ trước khi đổi
    @Column({ name: "old_price", type: "decimal", precision: 15, scale: 0 })
    oldPrice: number;

    // Giá mới sau khi đổi
    @Column({ name: "new_price", type: "decimal", precision: 15, scale: 0 })
    newPrice: number;

    // Người thực hiện thay đổi (có thể lưu tên hoặc ID)
    @Column({ name: "updated_by" })
    updatedBy: string;

    @CreateDateColumn({ name: "created_at" })
    createdAt: Date;
}
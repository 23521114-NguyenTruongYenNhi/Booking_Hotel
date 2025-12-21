import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});
const hrTransporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.HR_EMAIL_USER, // Email dành riêng cho nhân sự
        pass: process.env.HR_EMAIL_PASS  // Pass ứng dụng của email đó
    }
});
/**
 * Dịch vụ gửi Email xác nhận chuyên nghiệp cho Ruby Hotel
 * Hiển thị chi tiết: Khách hàng, Booking, Dịch vụ & Tài chính
 */
export const sendBookingEmail = async (bookingData: any) => {
    const { 
        bookingCode, customer, room, checkInDate, checkOutDate, 
        totalPrice, numGuests, services, specialRequests 
    } = bookingData;

    // --- 1. PHÂN TÍCH TÀI CHÍNH CHI TIẾT (13% VAT & Service Charge) ---
    const grandTotal = Number(totalPrice);
    const netTotal = Math.round(grandTotal / 1.13); // Giá chưa thuế phí (13%)
    const vatAmount = Math.round(netTotal * 0.10);  // Thuế VAT 10%
    const serviceCharge = Math.round(netTotal * 0.03); // Phí dịch vụ 3%

    // --- 2. HIỂN THỊ CHI TIẾT DỊCH VỤ ĐÃ CHỌN (SPECIAL SERVICES) ---
    const servicesRows = services && services.length > 0 
        ? services.map((s: any) => `
            <tr>
                <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; color: #4b5563; font-size: 13px;">+ ${s.name}</td>
                <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; text-align: right; color: #1e293b; font-weight: bold; font-size: 13px;">${Number(s.price).toLocaleString('vi-VN')} VND</td>
            </tr>
        `).join('')
        : `<tr><td colspan="2" style="padding: 15px 0; color: #94a3b8; font-size: 12px; font-style: italic;">No additional services were selected for this stay.</td></tr>`;

    // --- 3. TEMPLATE HTML LUXURY ---
    const htmlContent = `
        <div style="font-family: 'Garamond', serif; max-width: 650px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; color: #1a1a1a;">
            
            <div style="padding: 60px 20px; text-align: center; background-color: #000000;">
                <h1 style="color: #d4af37; margin: 0; font-size: 36px; letter-spacing: 8px; text-transform: uppercase; font-weight: 300;">RUBY HOTEL</h1>
                <p style="color: #71717a; font-size: 10px; margin-top: 12px; text-transform: uppercase; letter-spacing: 5px;">The Epitome of Heritage Luxury</p>
            </div>

            <div style="padding: 50px 40px;">
                <h2 style="font-size: 18px; color: #111827; border-bottom: 2px solid #d4af37; display: inline-block; padding-bottom: 5px; margin-bottom: 35px; text-transform: uppercase; letter-spacing: 2px;">Reservation Folio Confirmation</h2>
                
                <p style="font-size: 15px; color: #334155;">Dear <strong>${customer.fullName}</strong>,</p>
                <p style="font-size: 14px; color: #64748b; line-height: 1.8; margin-bottom: 40px;">Thank you for choosing Ruby Hotel. We are honored to confirm your reservation. Please find the complete manifest of your stay and financial summary below:</p>

                <div style="margin-bottom: 40px; padding: 25px; border: 1px solid #f1f5f9; border-radius: 12px; background-color: #f8fafc;">
                    <h4 style="margin: 0 0 15px 0; font-size: 11px; color: #d4af37; text-transform: uppercase; letter-spacing: 2px;">I. Guest Identification</h4>
                    <table style="width: 100%; font-size: 13px; color: #334155;">
                        <tr><td style="padding: 6px 0; color: #94a3b8;">Primary Guest:</td><td style="text-align: right; font-weight: bold;">${customer.fullName}</td></tr>
                        <tr><td style="padding: 6px 0; color: #94a3b8;">Email Address:</td><td style="text-align: right;">${customer.email}</td></tr>
                        <tr><td style="padding: 6px 0; color: #94a3b8;">Contact Number:</td><td style="text-align: right;">${customer.phone}</td></tr>
                        <tr><td style="padding: 6px 0; color: #94a3b8;">Identity/Passport:</td><td style="text-align: right;">${customer.citizenId || 'Verified on Arrival'}</td></tr>
                    </table>
                </div>

                <div style="margin-bottom: 40px;">
                    <h4 style="margin: 0 0 15px 0; font-size: 11px; color: #d4af37; text-transform: uppercase; letter-spacing: 2px;">II. Stay Manifest</h4>
                    <table style="width: 100%; border-collapse: collapse; border: 1px solid #f1f5f9;">
                        <tr style="background-color: #fcfcfc;">
                            <td style="padding: 15px; border-right: 1px solid #f1f5f9;">
                                <span style="font-size: 9px; color: #94a3b8; text-transform: uppercase;">Folio Reference</span><br>
                                <strong style="font-size: 14px; color: #b45309;">#${bookingCode}</strong>
                            </td>
                            <td style="padding: 15px;">
                                <span style="font-size: 9px; color: #94a3b8; text-transform: uppercase;">Unit Allocation</span><br>
                                <strong style="font-size: 14px;">Suite ${room.roomNumber} (${room.roomType.name})</strong>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding: 15px; border-right: 1px solid #f1f5f9; border-top: 1px solid #f1f5f9;">
                                <span style="font-size: 9px; color: #94a3b8; text-transform: uppercase;">Arrival Date</span><br>
                                <strong>${checkInDate}</strong>
                            </td>
                            <td style="padding: 15px; border-top: 1px solid #f1f5f9;">
                                <span style="font-size: 9px; color: #94a3b8; text-transform: uppercase;">Departure Date</span><br>
                                <strong>${checkOutDate}</strong>
                            </td>
                        </tr>
                    </table>
                    <p style="font-size: 11px; color: #64748b; margin-top: 10px; font-style: italic;">Occupancy: ${numGuests} Registered Guest(s)</p>
                </div>

                <div style="margin-bottom: 40px;">
                    <h4 style="margin: 0 0 15px 0; font-size: 11px; color: #d4af37; text-transform: uppercase; letter-spacing: 2px;">III. Premium Enhancements & Requests</h4>
                    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                        ${servicesRows}
                    </table>
                    
                    ${specialRequests ? `
                        <div style="padding: 20px; background-color: #fffbeb; border: 1px dashed #f59e0b; border-radius: 8px;">
                            <p style="margin: 0; font-size: 9px; color: #b45309; font-weight: bold; text-transform: uppercase;">Special Guest Instructions:</p>
                            <p style="margin: 8px 0 0 0; font-size: 13px; color: #78350f; font-style: italic;">"${specialRequests}"</p>
                        </div>
                    ` : ''}
                </div>

                <div style="background-color: #111827; color: #ffffff; padding: 40px; border-radius: 4px;">
                    <h4 style="margin: 0 0 25px 0; font-size: 10px; color: #64748b; text-transform: uppercase; letter-spacing: 4px; text-align: center;">Settlement Ledger</h4>
                    <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                        <tr>
                            <td style="padding: 8px 0; color: #94a3b8;">Accommodation & Services (Net)</td>
                            <td style="padding: 8px 0; text-align: right;">${netTotal.toLocaleString('vi-VN')} VND</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; color: #94a3b8;">Value Added Tax (10% VAT)</td>
                            <td style="padding: 8px 0; text-align: right;">+ ${vatAmount.toLocaleString('vi-VN')} VND</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; color: #94a3b8;">Service Charge (3%)</td>
                            <td style="padding: 8px 0; text-align: right; border-bottom: 1px solid #334151; padding-bottom: 15px;">+ ${serviceCharge.toLocaleString('vi-VN')} VND</td>
                        </tr>
                        <tr>
                            <td style="padding-top: 25px; font-size: 15px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px;">Total Balance Due</td>
                            <td style="padding-top: 25px; text-align: right; font-size: 26px; font-weight: bold; color: #fbbf24;">${grandTotal.toLocaleString('vi-VN')} VND</td>
                        </tr>
                    </table>
                </div>

                <div style="margin-top: 40px; padding: 20px; border: 1px solid #fee2e2; border-radius: 8px; text-align: center;">
                    <p style="margin: 0; font-size: 10px; color: #ef4444; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Cancellation Policy</p>
                    <p style="margin: 8px 0 0 0; font-size: 12px; color: #991b1b; line-height: 1.5;">Reservations are 100% refundable if cancelled at least 48 hours prior to check-in. Non-refundable policy applies thereafter.</p>
                </div>
            </div>

            <div style="padding: 50px 20px; text-align: center; background-color: #f8fafc; border-top: 1px solid #f1f5f9;">
                <p style="margin: 0; font-size: 11px; color: #1e293b; font-weight: bold; text-transform: uppercase; letter-spacing: 3px;">Ruby Hotel & Residences</p>
                <p style="margin: 10px 0 0 0; font-size: 10px; color: #94a3b8;">123 Ruby Heritage Boulevard, District 1, Ho Chi Minh City</p>
                <p style="margin: 5px 0 0 0; font-size: 10px; color: #94a3b8;">Reservations: +84 28 3823 4567 | Concierge: support@rubyhotel.com</p>
            </div>
        </div>
    `;

    try {
        await transporter.sendMail({
            from: `"Ruby Hotel Reservations" <${process.env.EMAIL_USER}>`,
            to: customer.email,
            subject: `Official Confirmation: #${bookingCode} - ${customer.fullName}`,
            html: htmlContent
        });
        console.log(`✅ Professional Luxury Folio sent to ${customer.email} for #${bookingCode}`);
    } catch (error) {
        console.error("❌ Email transmission failed:", error);
    }
};
export const sendWeeklyScheduleEmail = async (userEmail: string, userName: string, weekStart: string, userShifts: any[]) => {
    
    // --- 1. TỰ ĐỘNG TÍNH TOÁN PERIOD (KHÔNG LO LỖI UNDEFINED) ---
    const start = new Date(weekStart);
    const end = new Date(weekStart);
    end.setDate(start.getDate() + 6); // Cộng 6 ngày để ra Chủ Nhật

    const formatDate = (d: Date) => d.toLocaleDateString('en-GB'); // Định dạng DD/MM/YYYY
    const startDateStr = formatDate(start);
    const endDateStr = formatDate(end);

    // --- 2. THIẾT KẾ BẢNG LỊCH TRỰC (FIX LỖI HIỆN GIỜ 2 LẦN) ---
    const shiftRows = userShifts.length > 0 
        ? userShifts.map(s => {
            // "Morning (06:00 - 14:00)" -> Label: Morning | Time: 06:00 - 14:00
            const parts = s.shift.split(' (');
            const shiftLabel = parts[0].trim().toUpperCase();
            const shiftTime = parts[1] ? parts[1].replace(')', '') : '';

            return `
                <tr>
                    <td style="padding: 15px; border-bottom: 1px solid #f1f5f9; font-family: 'Courier New', monospace; font-size: 13px; color: #64748b;">
                        ${s.date}
                    </td>
                    <td style="padding: 15px; border-bottom: 1px solid #f1f5f9;">
                        <span style="font-size: 11px; font-weight: 800; color: #0f172a; letter-spacing: 1px;">${shiftLabel}</span>
                        ${shiftTime ? `<div style="margin-top: 4px; font-size: 10px; color: #0284c7; font-family: 'Courier New', monospace;">T: ${shiftTime}</div>` : ''}
                    </td>
                    <td style="padding: 15px; border-bottom: 1px solid #f1f5f9; text-align: right;">
                        <span style="font-size: 8px; padding: 4px 8px; background-color: #f0f9ff; color: #0ea5e9; border: 1px solid #e0f2fe; font-weight: 900; text-transform: uppercase;">Authorized</span>
                    </td>
                </tr>
            `;
        }).join('')
        : `<tr><td colspan="3" style="padding: 40px; text-align: center; color: #94a3b8; font-style: italic;">No shifts assigned for this cycle.</td></tr>`;

    // --- 3. TEMPLATE LUXURY HTML ---
    const htmlContent = `
        <div style="font-family: 'Garamond', serif; max-width: 650px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; color: #1a1a1a;">
            
            <div style="padding: 50px 20px; text-align: center; background-color: #0c0a09;">
                <h1 style="color: #d4af37; margin: 0; font-size: 32px; letter-spacing: 10px; text-transform: uppercase; font-weight: 300;">RUBY HOTEL</h1>
                <p style="color: #71717a; font-size: 9px; margin-top: 12px; text-transform: uppercase; letter-spacing: 5px;">HUMAN RESOURCES DEPARTMENT</p>
            </div>

            <div style="padding: 50px 45px;">
                <h2 style="font-size: 18px; color: #111827; border-bottom: 2px solid #d4af37; display: inline-block; padding-bottom: 5px; margin-bottom: 40px; text-transform: uppercase; letter-spacing: 3px;">Personnel Shift Manifest</h2>
                
                <p style="font-size: 15px; color: #1e293b;">Dear <strong>${userName}</strong>,</p>
                <p style="font-size: 14px; color: #64748b; margin-bottom: 40px; line-height: 1.6;">Your professional work schedule for the upcoming operational cycle has been finalized and authorized by the Executive Office.</p>

                <div style="margin-bottom: 40px; padding: 25px; border: 1px solid #f1f5f9; background-color: #f8fafc;">
                    <h4 style="margin: 0 0 15px 0; font-size: 10px; color: #d4af37; text-transform: uppercase; letter-spacing: 2px;">I. Roster Identification</h4>
                    <table style="width: 100%; font-size: 13px; color: #334155;">
                        <tr><td style="padding: 5px 0; color: #94a3b8;">Primary Personnel:</td><td style="text-align: right; font-weight: bold;">${userName}</td></tr>
                        <tr><td style="padding: 5px 0; color: #94a3b8;">Week Commencement:</td><td style="text-align: right;">${startDateStr}</td></tr>
                        <tr><td style="padding: 5px 0; color: #94a3b8;">Week Conclusion:</td><td style="text-align: right;">${endDateStr}</td></tr>
                    </table>
                </div>

                <div style="margin-bottom: 40px;">
                    <h4 style="margin: 0 0 20px 0; font-size: 10px; color: #d4af37; text-transform: uppercase; letter-spacing: 2px;">II. Authorized Shift Registry</h4>
                    <table style="width: 100%; border-collapse: collapse; border: 1px solid #f1f5f9;">
                        <thead>
                            <tr style="background-color: #fcfcfc;">
                                <th style="padding: 15px; text-align: left; font-size: 10px; color: #94a3b8; text-transform: uppercase;">Date</th>
                                <th style="padding: 15px; text-align: left; font-size: 10px; color: #94a3b8; text-transform: uppercase;">Category & Duration</th>
                                <th style="padding: 15px; text-align: right; font-size: 10px; color: #94a3b8; text-transform: uppercase;">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${shiftRows}
                        </tbody>
                    </table>
                </div>

                <div style="padding: 20px; background-color: #fefce8; border: 1px dashed #facc15; border-radius: 4px; font-size: 12px; color: #854d0e; line-height: 1.8;">
                    <strong>Directive:</strong> Clock-in 15 minutes prior to shift. Uniform and grooming must remain impeccable.
                </div>
            </div>

            <div style="padding: 40px 20px; text-align: center; background-color: #f8fafc; border-top: 1px solid #f1f5f9;">
                <p style="margin: 0; font-size: 11px; color: #1e293b; font-weight: bold; text-transform: uppercase; letter-spacing: 4px;">Ruby HR Department</p>
                <p style="margin: 8px 0 0 0; font-size: 9px; color: #94a3b8;">123 Ruby Heritage Boulevard, District 1, Ho Chi Minh City</p>
            </div>
        </div>
    `;

    return hrTransporter.sendMail({
        from: `"Ruby HR Department" <${process.env.HR_EMAIL_USER}>`,
        to: userEmail,
        subject: `OFFICIAL ROSTER | Week: ${startDateStr} - ${endDateStr} | ${userName}`,
        html: htmlContent
    });
};
# Auto Chi Tiêu (iOS / Expo)

Ứng dụng quản lý chi tiêu cá nhân thông minh trên iPhone (**React Native + Expo SDK 58 + TypeScript + Expo Router**), tối ưu trải nghiệm **ghi nhận chi tiêu 1 chạm không cần gõ bàn phím**, giả lập quét hóa đơn OCR / giọng nói và lịch theo dõi hạn mức ngân sách hằng ngày.

## Tính năng chính

- **Tab Tổng quan (`src/app/(tabs)/index.tsx`)**:
  - Thẻ tổng kết ngân sách tháng (`3.000.000 ₫` mặc định) với thanh tiến độ đổi màu thông minh (`< 70%` Xanh lá, `70–90%` Vàng cam, `> 90%` Đỏ).
  - Khu vực **Nhập nhanh 1 chạm (Zero-Typing Quick Add)** kèm thông báo hoàn tác tức thì và Bottom Sheet giả lập **Quét hóa đơn OCR / Giọng nói**.
  - Danh sách giao dịch gần đây nhóm theo *Hôm nay*, *Hôm qua*, *Ngày dd/MM*, hỗ trợ vuốt trái hoặc chạm nút xóa.
- **Tab Lịch chi tiêu (`src/app/(tabs)/calendar.tsx`)**:
  - Bộ chuyển tháng `< Tháng MM, YYYY >` kèm thống kê *Tổng chi tháng* và *Trung bình/ngày*.
  - Lưới lịch 7 cột (`T2 -> CN`) hiển thị số tiền rút gọn (`85k`, `1.2tr`) và mã màu Heatmap 4 mức theo hạn mức ngày (`100.000 ₫/ngày`).
  - Danh sách chi tiết giao dịch theo từng ngày đang chọn bên dưới lịch.
- **Tab Thống kê (`src/app/(tabs)/analytics.tsx`)**:
  - Biểu đồ thanh tỷ trọng chi tiêu theo danh mục, tỷ lệ giao dịch tự động không gõ phím và bảng phân tích chi tiết từng nhóm chi tiêu.

## Cài đặt & Chạy ứng dụng

```bash
npm install
npm start        # Mở Expo Metro Bundler (quét QR bằng Expo Go trên iPhone)
npm run web      # Mở bản Web Preview trên trình duyệt
npm run ios      # Chạy trên iOS Simulator (macOS + Xcode)
```

## Kiểm tra chất lượng code

```bash
npm run typecheck   # Kiểm tra kiểu TypeScript (tsc --noEmit)
npm run lint        # Kiểm tra quy chuẩn ESLint (expo lint)
npm test            # Chạy bộ kiểm thử đơn vị Jest
```

# Tài liệu Kiến trúc Module "Tài năng Kỷ nguyên số" (Journey Map)

## 1. Tổng quan Kiến trúc

Module này được thiết kế theo hướng Component-Driven, với một Bản đồ Hành trình (Journey Map) đóng vai trò trung tâm để điều hướng ứng viên đi qua 4 thử thách:
1. Đăng ký hồ sơ (`/journey/registration`)
2. Thử thách AI (`/journey/assessment`)
3. Phỏng vấn (`/journey/interview`)
4. Kết quả & Học bổng (`/journey/result`)

**Tech Stack:**
- Next.js 14 (App Router)
- Tailwind CSS v4
- SWR cho Data Fetching
- React Hook Form + Zod (Validation)
- Recharts (Vẽ biểu đồ mạng nhện - Radar)

## 2. Cách chạy và Mock Data

- **Chạy dự án:** `npm run dev` (hoặc `yarn dev`).
- **Mock Data:** Toàn bộ dữ liệu của chương trình (stages, status, title) hiện đang được load từ file `src/mocks/journey.mock.ts`. Component sẽ gọi API nội bộ bằng SWR tới route `src/app/api/journey/progress/route.ts` để giả lập quá trình fetch từ Backend thật.
- Các API route còn lại (draft, booking, submit test) cũng có thể được bổ sung route tương tự.

## 3. Danh sách API Backend cần triển khai (TODO BE)

Để module này hoạt động thật 100%, Backend Team cần cung cấp các REST API sau:

1. `GET /api/journey/progress`
   - **Response:** `{ programId, name, startDate, endDate, stages: [{ id, status, progressPercent... }] }`
   - **Mục đích:** Lấy trạng thái tổng quan để vẽ map.

2. `PATCH /api/journey/registration/draft`
   - **Request:** Payload form Đăng ký hồ sơ.
   - **Mục đích:** Autosave dữ liệu form (debounce 2s) khi user đang điền.

3. `POST /api/journey/assessment/submit`
   - **Request:** Danh sách đáp án trắc nghiệm + tự luận.
   - **Response:** Nhận xét từ AI, điểm thành phần các trục kỹ năng.

4. `POST /api/journey/interview/booking`
   - **Request:** `{ date, time }`
   - **Mục đích:** Xác nhận lịch phỏng vấn.

## 4. Checklist công việc cho giai đoạn sau
- [ ] Gắn Redux/Zustand nếu cần share state global giữa các chặng thay vì dùng LocalStorage.
- [ ] Cấu hình Upload File lên AWS S3 hoặc Cloudinary ở màn Registration.
- [ ] Tích hợp WebSocket cho bài thi Thử thách AI nếu cần đếm giờ server-side chống gian lận.

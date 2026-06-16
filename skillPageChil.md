markdown# MASTER PROMPT — Hoàn thiện hệ thống "Tài năng Kỷ nguyên số" (Journey Map Module)
## Gửi Agent Antigravity Code — Triển khai end-to-end

---

## 0. Bối cảnh & phạm vi

Dự án: HR Attendance Management System / hệ thống tuyển sinh FPT University — module mới "Tài năng Kỷ nguyên số" (chương trình học bổng YOU'LL BELONG 2026, 15/05/2026 - 15/07/2026).

Stack hiện có: Next.js 14 (App Router), TypeScript (strict mode), Tailwind CSS v4, shadcn/ui, SWR, react-hook-form + zod, recharts.

Trước khi viết bất kỳ dòng code nào, agent PHẢI:
1. Đọc toàn bộ `globals.css` hiện tại và design system document đã có (color tokens, typography, spacing) để đảm bảo mọi component mới dùng đúng CSS variables, không hardcode màu/spacing.
2. Đọc cấu trúc thư mục hiện tại (`src/components`, `src/app`, `src/hooks`, `src/types`, `src/lib`) để tránh trùng lặp utility/convention đã tồn tại.
3. Liệt kê ra plan implementation (danh sách file sẽ tạo/sửa, theo thứ tự dependency) TRƯỚC khi code, để review trước khi chạy.

---

## 1. Phạm vi tính năng (Feature Scope)

### 1.1 Journey Map tổng (`/journey`)
- Component `JourneyMap.tsx`: SVG bản đồ hành trình, render N "đảo" (stages) động theo `JourneyProgram.stages` (không hardcode số lượng node — dùng layout algorithm chia đều theo `viewBox`).
- `JourneyNode.tsx`: 3 trạng thái `completed | active | locked`, dùng `foreignObject` để nhúng shadcn component, có animation pulse/unlock.
- `JourneyPath.tsx` + `generatePath.ts`: đường dotted nối node, animate dash-flow khi node trước `completed`.
- Responsive: desktop = bản đồ ngang (SVG), mobile (`< md`) = vertical stepper timeline.
- `ProgramInfoCard.tsx`: tên chương trình, thời gian, đơn vị tổ chức.
- `AchievementPanel.tsx`: % hoàn thành tổng, badge đã đạt.

### 1.2 Sub-pages chi tiết từng thử thách
| Route | Mục đích | Component chính |
|---|---|---|
| `/journey/registration` | Form đăng ký hồ sơ + upload tài liệu | `RegistrationForm.tsx`, `FileUploadField.tsx` |
| `/journey/assessment` | Bài test năng lực AI (trắc nghiệm + tự luận, timer) | `AssessmentIntro.tsx`, `AssessmentRunner.tsx`, `AssessmentTimer.tsx`, `AssessmentResultSummary.tsx` |
| `/journey/interview` | Đặt lịch phỏng vấn, checklist chuẩn bị | `InterviewSlotPicker.tsx`, `InterviewDetailCard.tsx`, `InterviewChecklist.tsx`, `InterviewCountdown.tsx` |
| `/journey/result` | Công bố kết quả & học bổng, bước tiếp theo | `ResultPendingState.tsx`, `ResultHeroCard.tsx`, `NextStepsCard.tsx`, `ResultFeedback.tsx` |

### 1.3 Hạ tầng dùng chung
- `JourneyStageLayout.tsx`: breadcrumb, nút "Quay lại bản đồ", header title/description.
- `useStageGuard(stageId)`: redirect `/journey` + toast nếu stage `locked`.
- `useJourneyProgress()`: SWR hook lấy `JourneyProgram` từ `/api/journey/progress`.
- `journey.vi.ts`: tập trung toàn bộ string tiếng Việt.
- Types tại `src/types/journey.ts` (`JourneyProgram`, `JourneyStage`, `StageStatus`).

---

## 2. Data layer / Mock API

Tạo các route handler mock (App Router) — đủ để FE chạy độc lập trước khi BE thật sẵn sàng:
src/app/api/journey/

├── progress/route.ts          GET  -> JourneyProgram

├── registration/route.ts      POST, PATCH (draft)

├── assessment/

│   ├── questions/route.ts     GET  -> danh sách câu hỏi

│   └── submit/route.ts        POST -> kết quả AI

├── interview/

│   ├── slots/route.ts          GET

│   ├── booking/route.ts        POST

│   └── reschedule/route.ts     PATCH

└── result/route.ts             GET

Mock data đặt trong `src/mocks/journey/*.mock.ts`, tách riêng theo domain. Mỗi route trả về đúng shape type đã định nghĩa trong `src/types/journey.ts` (mở rộng thêm types cho assessment/interview/result nếu cần — định nghĩa rõ trong cùng file hoặc file riêng `journey.assessment.ts`, `journey.interview.ts`, `journey.result.ts`).

---

## 3. Yêu cầu chi tiết theo màn (bám theo spec đã thống nhất trước đó)

### 3.1 Đăng ký hồ sơ
- Form 3 section (Thông tin cá nhân / Học vấn / Xác nhận) qua `Tabs` hoặc `Accordion`.
- Validate bằng zod (`registrationSchema.ts`), `react-hook-form` + `zodResolver`.
- Upload file: validate type (.pdf/.jpg/.png), max 5MB, preview tên file.
- Autosave draft debounce 2s (`PATCH /draft`), toast khi save thành công/lỗi.
- Nếu stage `completed` → read-only mode + nút "Yêu cầu chỉnh sửa" (modal confirm).

### 3.2 Thử thách AI
- Intro screen → modal xác nhận → `AssessmentRunner`.
- Timer countdown, đổi màu đỏ khi < 5 phút, auto-submit khi hết giờ.
- 2 loại câu hỏi: `MultipleChoiceQuestion` (RadioGroup), `OpenEndedQuestion` (Textarea + char counter).
- Cảnh báo khi tab bị ẩn (`visibilitychange`), không phạt — chỉ toast nhắc.
- Kết quả: loading "AI đang phân tích..." → `AssessmentResultSummary` với radar chart (recharts) breakdown theo kỹ năng.
- Nếu `completed`: hiển thị kết quả read-only, không cho làm lại.

### 3.3 Phỏng vấn
- Chưa có lịch → `InterviewSlotPicker` (Calendar + slot list).
- Đã có lịch → `InterviewDetailCard` (thời gian, hình thức, link/địa chỉ, người phỏng vấn) + `InterviewChecklist` + `InterviewCountdown` (nếu trong 7 ngày).
- Đổi lịch tối đa 2 lần, hiển thị số lần còn lại.

### 3.4 Kết quả & Học bổng
- Pending: illustration + countdown đến `endDate` chương trình.
- Có kết quả: `ResultHeroCard` (đạt/không đạt, mức học bổng), `NextStepsCard` (checklist bước tiếp theo có deadline), nút tải thư mời nhập học (PDF).
- Nếu đạt: confetti 1 lần (flag sessionStorage tránh lặp).
- Nếu không đạt: `ResultFeedback` + CTA liên hệ tư vấn/chương trình khác.

---

## 4. Yêu cầu chất lượng kỹ thuật (Definition of Done)

1. **TypeScript strict**: không `any`, tất cả props/state có interface/type rõ ràng.
2. **Performance**:
   - `React.memo` cho `JourneyNode`, các component danh sách câu hỏi.
   - SWR config: `revalidateOnFocus: false`, tránh infinite refetch — review lại các hook fetch hiện có trong dự án theo issue đã audit trước đó.
3. **Accessibility (WCAG AA)**:
   - Mọi node bản đồ có `role`, `aria-label` mô tả trạng thái.
   - Contrast màu đạt AA trên mọi trạng thái (completed/active/locked).
   - Keyboard navigation đầy đủ (Tab/Enter) cho map và form.
4. **Responsive**: mobile-first, kiểm tra tại breakpoint `sm`, `md`, `lg`.
5. **Error/Loading states**: `Skeleton` cho loading, `Alert variant="destructive"` + nút "Thử lại" cho error — áp dụng đồng nhất mọi trang.
6. **Testing**:
   - Unit test cho `generatePathBetweenNodes`, `generateAllPaths` (Jest).
   - Unit test `JourneyNode` render đúng theo từng `status` (React Testing Library).
   - Unit test `AssessmentTimer` (giả lập hết giờ → trigger callback submit).
7. **i18n-ready**: toàn bộ text tiếng Việt qua `journey.vi.ts`, không hardcode chuỗi trong JSX.
8. **Build pass**: `npm run build` và `npm run lint` không lỗi/warning mới phát sinh.

---

## 5. Quy trình thực hiện (yêu cầu agent tuân theo thứ tự)

1. **Phase 0 — Khảo sát**: đọc design system, cấu trúc hiện có, liệt kê plan file (path + mô tả ngắn). Dừng lại chờ xác nhận nếu plan có điểm chưa rõ (ví dụ: vị trí đặt `(dashboard)` route group có đúng convention hiện tại không).
2. **Phase 1 — Foundation**: types, mock data, route handlers, hooks (`useJourneyProgress`, `useStageGuard`), `journey.vi.ts`, `journey.css`.
3. **Phase 2 — Journey Map tổng**: `generatePath.ts`, `JourneyPath`, `JourneyNode`, `JourneyMap`, `ProgramInfoCard`, `AchievementPanel`, page `/journey`.
4. **Phase 3 — Sub-pages**: triển khai từng route theo thứ tự `registration → assessment → interview → result`, mỗi route đi kèm component con + mock API riêng.
5. **Phase 4 — Layout & Guard chung**: `JourneyStageLayout`, `useStageGuard`, tích hợp vào tất cả sub-pages.
6. **Phase 5 — Testing & polish**: viết test, chạy lint/build, rà soát accessibility, animation, responsive trên các breakpoint.
7. **Phase 6 — Tích hợp navigation**: thêm menu item "Tài năng Kỷ nguyên số" vào sidebar hiện có, kiểm tra active state routing.

Sau mỗi phase, agent tóm tắt ngắn: file đã tạo/sửa, kết quả lint/build (nếu chạy được), và các điểm cần lưu ý/giả định đã đưa ra.

---

## 6. Giả định cần agent xác nhận hoặc tự quyết định hợp lý nếu thiếu thông tin

- Route group: dùng `(dashboard)` nếu đã tồn tại trong dự án, ngược lại đặt trực tiếp `src/app/journey/`.
- Auth/permission: giả định middleware auth đã có ở tầng layout cha — không tự thêm logic auth mới trừ khi phát hiện thiếu.
- Icon set: dùng `lucide-react` (đã có sẵn theo package list).
- Confetti: dùng giải pháp CSS/SVG thuần, không thêm dependency mới nếu không cần thiết.

---

## 7. Output mong đợi cuối cùng

- Toàn bộ source code cho các phase trên, tổ chức theo cấu trúc thư mục đã mô tả.
- File `JOURNEY_MODULE_README.md` ngắn gọn: tổng quan kiến trúc, cách chạy, cách mock data, danh sách API cần BE implement thật (path + method + shape request/response), checklist còn TODO (nếu có).
- Danh sách test đã viết và cách chạy (`npm run test`).
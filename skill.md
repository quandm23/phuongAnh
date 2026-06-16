# YÊU CẦU NÂNG CẤP UI/UX CHUYÊN SÂU — Feature: "Tài năng Kỷ nguyên số" (Journey Map)

Bạn đóng vai trò là một Senior Frontend Engineer & UI/UX Expert. Nhiệm vụ của bạn là refactor và nâng cấp toàn diện component `JourneyMap` hiện tại, sử dụng hệ sinh thái **Next.js App Router, Tailwind CSS, shadcn/ui** và **Framer Motion** (hoặc CSS Animations nâng cao) để đạt chuẩn thiết kế "Premium & Dynamic".

## 1. Yêu cầu về Triết lý Thiết kế (Design Philosophy)
- **Aesthetics:** Thiết kế mang phong cách hiện đại (Modern/Tech-oriented), tận dụng tối đa không gian (whitespace), Glassmorphism (nếu phù hợp) và hệ thống màu sắc HSL mượt mà của shadcn/ui.
- **Micro-interactions:** Mọi tương tác của người dùng (hover, click, unlock) phải có phản hồi thị giác (visual feedback) mượt mà. KHÔNG sử dụng các component khô khan; tất cả node phải sống động.
- **Responsive-First:** SVG Map ngang (`viewBox="0 0 800 300"`) hiện tại rất khó xem trên Mobile. Yêu cầu xử lý logic:
  - **Desktop/Tablet:** Hiển thị dạng sơ đồ trục ngang (Horizontal timeline).
  - **Mobile:** Chuyển đổi mượt sang dạng trục dọc (Vertical timeline) để người dùng có thể scroll tự nhiên. Tọa độ (NodePositions) phải được tính toán động (dynamic) theo breakpoint.

## 2. Nâng cấp Hệ thống Component bằng shadcn/ui
Sử dụng các component của shadcn/ui để bọc và hiển thị thông tin Node thay vì tự custom thô:
- **Node Hover:** Khi hover vào một `JourneyNode` (trạng thái active hoặc completed), hiển thị `HoverCard` hoặc `Tooltip` (từ shadcn/ui) chứa chi tiết mô tả (description) và thời hạn (deadline) của vòng thi.
- **Status Badge:** Tích hợp component `Badge` của shadcn/ui để thể hiện trạng thái (Ví dụ: `Badge variant="default"` cho Active, `variant="secondary"` cho Completed, `variant="outline"` cho Locked).
- **Icons:** Sử dụng hệ thống icon `lucide-react` thống nhất, có animation spin hoặc pulse nhẹ với các vòng đang `active`.

## 3. Hoàn thiện Trải nghiệm Hoạt ảnh (Animations)
Nâng cấp logic SVG Path và Node CSS:
- **Đường đi (Journey Path):** 
  - Khi một Node được mở khóa (từ locked -> active), đường đứt nét (dotted path) nối đến node đó phải chạy animation "đổ mực" (stroke-dashoffset) có easing (ease-in-out) thay vì linear đơn điệu.
  - Áp dụng gradient stroke (ví dụ từ màu của node cũ sang màu của node mới) thay vì một màu solid tẻ nhạt.
- **Nút trạm (Journey Node):**
  - **Active State:** Vòng ring bên ngoài cần có hiệu ứng `ping` hoặc tỏa sáng (Glow effect) nhịp nhàng (dùng `box-shadow` với màu primary có opacity).
  - **Unlocked Transition:** Thêm hiệu ứng bung nở (spring bounce) cực kỳ mượt mà vào khoảnh khắc user chuyển từ màn hình cũ sang màn hình báo kết quả mở khóa vòng mới.

## 4. Tối ưu Code Architecture & Accessibility
- **Logic Tính toán tọa độ:** Không hardcode `NODE_POSITIONS` cố định. Viết một utility function `calculateNodePositions(containerWidth, containerHeight, stagesCount)` để SVG tự động dàn đều dù có 4 hay 10 vòng thi.
- **Accessibility (a11y):** Các Node trong SVG phải hỗ trợ điều hướng bằng bàn phím (Tab navigation). Khi Focus, phải có hiệu ứng `ring` rõ ràng. Cung cấp aria-labels đầy đủ cho trình đọc màn hình.
- **Loading State:** Thay vì chỉ hiện trang trắng, hãy làm một Skeleton loader (shadcn `Skeleton`) có hình dáng giống Journey Map để giảm bớt Perceived Load Time.

## Output mong đợi từ Agent:
1. File tính toán vị trí động `generatePath.ts` (Hỗ trợ cả hướng ngang và hướng dọc).
2. Tích hợp `HoverCard` / `Tooltip` từ shadcn/ui vào `JourneyNode.tsx`.
3. Bản cập nhật `journey.css` (hoặc cấu hình Tailwind config) cho các custom animations (Gradient stroke, Glow effect, Spring Unlock).
4. Code hoàn chỉnh `JourneyMap.tsx` đã xử lý Responsive (chuyển đổi ngang/dọc) thay vì chỉ gắn cứng một SVG Box.
📝 PROMPTS SỬA CỤ THỂ
PROMPT 1 — Fix Hero Card
The hero card on the right side is visually empty and wastes 40% of the 
viewport. Replace the placeholder card with a live progress widget showing:
- A circular progress ring (e.g., 0% complete) 
- 3 milestone steps with status icons (locked/unlocked/completed)
- A mini stat: "X/6 islands unlocked"
- Keep the playful rounded card style but add real content density

The decorative shapes (yellow square, purple circle) should be removed or 
replaced with subtle floating island thumbnails to reinforce the map concept.

PROMPT 2 — Fix Typography Hierarchy
The hero typography has no mid-weight bridge between the 900-weight headline 
and the light subtext. Fix by:
- Reducing headline weight from 900 to 800
- Adding a mid-size eyebrow label above the headline (current "2026 ADMISSIONS" 
  badge, enlarged to 14px uppercase tracking-widest)
- Increasing subtext from ~14px to 16px with line-height 1.6
- Change "Digital Era Talent" gradient from purple-to-blue to a single 
  brand blue (#3B5BDB) to avoid competing with the button CTA
- "Tìm Hiểu Thêm" secondary button: change from white outline to 
  solid white with dark text for WCAG AA contrast compliance

PROMPT 3 — Fix Journey Map Section (Critical)
The journey map section has critical layout and UX issues. Redesign it as:

BACKGROUND: Replace the flat teal (#7DC5B8) with a gradient that transitions 
from the hero's lavender-blue at the top to a deeper ocean teal at center. 
Add subtle wave/cloud SVG decorations at the transition point between sections 
to create visual continuity.

MAP SIZE: The island map image should be 70-80% viewport width max, centered, 
with a natural paper/parchment border frame (box-shadow + slight rotation -1deg 
for character). Remove the hard rectangular crop — use a mask with soft cloud 
edges to blend into the background.

INTERACTIVITY HINTS: Overlay numbered hotspot buttons (1–6) on each island 
position. Each hotspot shows a tooltip on hover: island name + lock/unlock 
status. Add a subtle "pulse" animation on the currently active/unlocked island.

NAVIGATION: Add a bottom dock with 6 island thumbnails and progress dots 
so users understand the full journey scope without guessing.

EMPTY STATE: If map is the first visit, show an animated arrow pointing 
to island 01 with text "Bắt đầu hành trình tại đây →"

PROMPT 4 — Fix Modal UX
The "Đặt tên cho Đảo" modal needs UX and copy improvements:

ICON: Replace the generic location pin icon with an island + flag icon 
to match the map theme.

COPY: Change title to "Đặt tên cho Đảo của bạn 🏝️" and subtext to 
"Tên này sẽ xuất hiện trên bản đồ hành trình của bạn." (more concrete, 
less technical than "lưu trữ trên trình duyệt")

BUTTONS: 
- "Hủy" → style as outlined button with border: 1px solid #E2E8F0, 
  border-radius: 12px, same height as primary button (never plain text link)
- "Lưu Tên" → keep primary blue but ensure it's the same hex as 
  navbar CTA button (consistent color token)
- Minimum touch target 44x44px for both buttons

INPUT: 
- Add character counter (e.g., "0/30") bottom-right of input
- On focus, border color should use the same blue as the primary button
- Add success state: checkmark icon appears when user types ≥ 3 characters

ANIMATION: Modal should enter with scale(0.95) → scale(1) + fade-in over 200ms. 
Background overlay should be backdrop-blur(4px) NOT blur(8px+) — 
keep the map visible in the background for context.

PROMPT 5 — Global Consistency Fixes
Apply these design system fixes globally across all screens:

COLOR TOKENS — establish 3 levels:
- Primary CTA: #3B5BDB (one blue only, used for all buttons & links)
- Accent: #7C3AED (purple, used ONLY for the brand wordmark)  
- Neutral background: lavender hero → teal map (use CSS custom properties, 
  never hardcode the same color in different values across components)

NAVBAR: Remove redundancy — "Tinh Hoa Map" nav link and "Continue Journey" 
button serve the same destination. Keep only the button CTA. Replace nav link 
with a progress indicator: "Hành trình: 0/6 đảo" with a mini progress bar.

SPACING SYSTEM: All sections should use consistent vertical rhythm — 
hero padding-top: 120px, section gaps: 80px, card internal padding: 32px.

BORDER RADIUS: Standardize to 16px for cards, 12px for buttons, 
8px for inputs, 50px for pills/badges. Currently mixing different radii 
inconsistently across components.

FONT: If using Inter or similar, lock to 3 weights only: 400/600/800. 
Remove any 300 or 900 usage.
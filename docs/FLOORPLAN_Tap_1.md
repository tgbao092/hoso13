# Mặt bằng nháp (Floorplan) — Hồ Sơ 13 • Tập 1: Nhà Hát Màn Đen

> **Nguồn đối chiếu:** Ảnh nền 2D `assets/scenes/nano_banana_3/foyer.png` (`1344×756` px, phối cảnh 1 điểm tụ nhìn thẳng hướng Bắc), [GDD_Tap_1.md](GDD_Tap_1.md), [data.js](../js/data.js), [app.js](../js/app.js), [art.js](../js/art.js), [puzzles.js](../js/puzzles.js), [state.js](../js/state.js).
> **Hệ tọa độ quy ước (đơn vị: mét):** Game dùng **Babylon.js hệ tay trái (left-handed)** — gốc cục bộ của Sảnh `(0, 0, 0)` đặt tại tâm ngưỡng **Cửa chính từ Ngoài phố vào Sảnh** (mặt sàn `y = 0.00 m`, vách Nam `z = 0.00 m`). Trục `+X` hướng **Đông / phải**, `+Y` hướng **lên trên** (tầm mắt camera `1.65 m`), `+Z` hướng **Bắc / tiến tới trước** — khớp trực tiếp mọi tọa độ trong tài liệu.
> **Quy ước góc quay `facingYaw` (quay quanh `+Y`, hệ tay trái Babylon.js):** `0°` = nhìn `+Z` (Bắc), `90°` = nhìn `+X` (Đông), `180°` = nhìn `-Z` (Nam), `270°` = nhìn `-X` (Tây).

## 1. Sảnh (`foyer`) — Kích thước, tọa độ tương đối & điểm sinh (`spawnPoints`)

### Kích thước ước lượng & quy ước trục `y`
- **Khối bao Sảnh:** **Dài (sâu Z) `7.0 m` × Rộng (X) `8.5 m` × Cao (Y) `3.4 m`** (`x ∈ [-4.00, +4.50]`, `y ∈ [0.00, 3.40]`, `z ∈ [0.00, 7.00]`).
- **Mốc neo dọc tại vách Bắc (`z = 7.00 m`):** Cửa đôi đỏ vào Khán phòng có mép sàn `y_px ≈ 524 px` và đỉnh cánh `y_px ≈ 205 px` → `319 px = 2.10 m` (**tỉ lệ `≈ 151.9 px/m`**). Đường chân trời ứng với **tầm mắt `1.65 m`** nằm ở `y_px = 524 - 1.65 × 151.9 ≈ 273 px` (`36.1%` chiều cao ảnh), khớp đường tụ của thảm đỏ, lam gỗ chân tường và tầm mắt nhân vật Khoa.
- **Chiều cao trần:** Đường phào trần tại vách Bắc ở `y_px ≈ 20 px` (`504 px ≈ 3.32 m`), làm tròn lên **`3.40 m`** để dựng phòng hộp.
- **Cấu trúc giật cấp (đã chốt giữ ngay khi dựng whitebox):** Vách Bắc chia 4 đoạn — hốc giữa chứa cửa đôi Khán phòng (`z = 7.00 m`, `x ∈ [-1.85, +1.35]`), hai cánh tường nhô về phía Nam **`0.80 m`** (`z = 6.20 m`) đặt Bảng thông báo (`x ∈ [-4.00, -1.85]`) và Quầy vé (`x ∈ [+1.35, +3.30]`), và hốc góc Đông-Bắc (`z = 7.00 m`, `x ∈ [+3.30, +4.50]`) đặt cửa đơn mở hé vào Văn phòng.
- **Ước lượng chiều sâu Z:** `[GIẢ ĐỊNH]` Từ tỉ lệ bề rộng thảm đỏ tại cửa Khán phòng so với mép dưới ảnh (`~1.93×`, khớp `(756−273)/(524−273) = 1.924`) với góc nhìn ngang giả định `HFOV ≈ 65°` (`f ≈ 1055 px`), khoảng cách camera đến vách Bắc là `~6.94 m`, làm tròn **`7.0 m`** (biên sai số hợp lý `6.5–7.5 m`). Biên vách Tây (`x = -4.00 m`), vách Đông (`x = +4.50 m`) và toàn bộ vách Nam (`z = 0.00 m`) khuất khỏi ảnh.
- **Quy ước `y`:**
  - **Cửa, vật thể khối, đạo cụ & hotspot:** `y` là **tâm mesh (`pivot center`)** tính từ mặt sàn cục bộ `y = 0.00 m` (ví dụ cửa cao `2.10 m` đặt chạm sàn có tâm `y = 1.05 m`; tờ giấy mỏng dày `0.02 m` đặt trên mặt bệ cao `0.98 m` có đáy chạm `0.98 m` và tâm `y = 0.99 m`).
  - **Nhân vật đứng sàn (`Khoa`) & `spawnPoints`:** `y = 0.00 m` là **đáy sàn / chân collider (`y_base`)**; camera người chơi nằm tại `y_eye = y + 1.65 m`.

### Bảng tọa độ tương đối `(x, y, z)` tính từ cửa vào `(0, 0, 0)`

| Hạng mục / Điểm tương tác | Mã / Tọa độ 2D (`app.js`) | `(x, y, z)` (m) | Neo `y` | Kích thước / Cao độ tham chiếu | Trạng thái dữ liệu |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Cửa chính (Ngoài phố ↔ Sảnh)** — vách Nam | `door_foyer_to_ext` | `(0.00, 1.05, 0.00)` | Tâm mesh | Rộng `1.60 m` × cao `2.10 m` (đáy `0.00`) | `[GIẢ ĐỊNH]` (sau lưng camera) |
| **Cửa đôi vào Khán phòng** — vách Bắc (giữa) | `door_foyer_to_aud` | `(0.00, 1.05, 7.00)` | Tâm mesh | Thông thủy `1.50 × 2.10 m` (phủ bì `1.70 × 2.21 m`, đáy `0.00`) | Neo từ `foyer.png` (`x ≈ 560..784 px`) |
| **Cửa đơn vào Văn phòng** — hốc Đông-Bắc | `door_foyer_to_office` | `(+3.85, 1.05, 7.00)` | Tâm mesh | Rộng `0.90 m` × cao `2.10 m` (đáy `0.00`, mở hé vào trong) | Neo từ `foyer.png` |
| **Đồng hồ 00:13** | `ev_clock` / `foyer_clock` (`50%, 16%`) | `(0.00, 2.74, 6.95)` | Tâm mesh | Đường kính phủ bì `0.84 m` (đáy `2.34 m`, đỉnh `3.17 m`); đèn trần `(0.00, 3.25, 6.60)` | Neo từ `foyer.png` (`x = 672, y ≈ 42..169 px`) |
| **Nguồn âm rèm trái của Khoa** *(chặng 1)* | `ev_speaker_wire` *(ở Khán phòng)* | `(-3.00, 1.80, 12.00)` | Tâm nguồn âm | Emitter lọc xuyên tường (low-pass/occluded) đặt sau vách Bắc/Tây-Bắc; **không dựng rèm trong Sảnh** | Đã chốt canon + `[GIẢ ĐỊNH]` tọa độ |
| **Khoa** (nhân vật) | `foyer_khoa` (`32%, 55%`) | `(-1.25, 0.00, 6.10)` | Đáy sàn (`y_base`) | Cao `~1.70 m`; tâm tương tác `(-1.25, 1.30, 6.10)`, đứng lệch trái mép thảm đỏ | Neo từ `foyer.png` |
| **Bảng thông báo cải tạo** | `foyer_notice` (`13%, 36%`) | `(-2.95, 1.65, 6.15)` | Tâm mesh | Tủ gỗ kính `1.40 × 1.55 m` (đáy `0.88 m`, đỉnh `2.43 m`) | Neo từ `foyer.png` (cánh trái nhô `0.80 m`) |
| **Quầy vé & khung song sắt** | `foyer_ticket` (`76%, 52%`) | `(+2.35, 1.55, 6.18)` | Tâm mesh | Khung song sắt trên vách `z = 6.20 m`; mặt bệ gỗ cao `0.98 m`, rộng `1.65 m`, sâu `0.30 m` (`z ∈ [5.90, 6.20]`, tâm `(+2.35, 0.98, 6.05)`) | Neo từ `foyer.png` (cánh phải nhô `0.80 m`) |
| **Sơ đồ hiện tại** (`12 phòng • 12,8 m`) | `ev_current_plan` *(trên bệ Quầy vé)* | `(+2.85, 0.99, 5.98)` | Tâm mesh | Tờ giấy mỏng dày `0.02 m` (đáy `y = 0.98 m`), nằm gọn **trong mặt bệ quầy vé** `z ∈ [5.95, 6.00]` | Neo từ `foyer.png` |
| **Thảm đỏ dẫn trục** *(tham chiếu bố cục)* | *(không tương tác)* | `(0.00, 0.005, 3.50)` | Tâm mesh | Dày `0.01 m` (đáy `y = 0.00 m`), rộng `1.50 m`, trải `z = 0.20 → 6.80 m` | Neo từ `foyer.png` (bề rộng đầu Bắc `~220 px`) |

> **Ghi chú:** **Không dựng cửa vật lý `Sảnh ↔ Hậu trường`** ở bản 3D (đã chốt). Giữ nguyên `'backstage'` / `'foyer'` trong `js/data.js` để không làm gãy các bài test cũ. Tương tự, `foyer.png` **không có rèm trái**; tiếng gõ giả của Khoa tại Sảnh phát từ emitter lọc xuyên tường phía sau vách Bắc/Tây-Bắc.

### Điểm sinh (`spawnPoints`) — Sảnh (`foyer`)
> Mọi `spawnPoint` neo tại **đáy sàn `y = 0.00 m`** (camera ở `y = 1.65 m`), lùi vào trong phòng **`0.80 m`** khỏi tường cửa để tránh kẹt capsule collider (`r ≈ 0.35 m`) hoặc kích hoạt lặp trigger chuyển cảnh khi vừa nạp phòng.

| `spawnId` | `(x, y, z)` (m) | `facingYaw` | Hướng nhìn & mục đích |
| :--- | :--- | :---: | :--- |
| `foyer_from_exterior` | `(0.00, 0.00, 0.80)` | `0°` | Nhìn `+Z` (Bắc): thấy thẳng cửa Khán phòng, đồng hồ `00:13` và Khoa. Mặc định khi mới vào từ Ngoài phố / mở đầu game. |
| `foyer_from_auditorium` | `(0.00, 0.00, 6.20)` | `180°` | Nhìn `-Z` (Nam): hướng ra cửa chính; cách Khoa (`x = -1.25 m`) hơn `1.25 m`. Dùng khi quay về từ Khán phòng. |
| `foyer_from_office` | `(+3.85, 0.00, 6.20)` | `180°` | Nhìn `-Z` (Nam): khoảng sàn thoáng trước hốc Đông-Bắc; cách mép Quầy vé (`x = +3.30 m`) là `0.55 m`. Dùng khi quay về từ Văn phòng. |

## 2. Liên thông 8 phòng — Kiến trúc nạp từng phòng qua cửa chuyển cảnh

Mỗi phòng được nạp như **một cảnh cục bộ độc lập** (sàn cục bộ `y = 0.00 m`, không ghép chung một lưới hình học 8 phòng). Khi kích hoạt `doorId`, hệ thống nạp `toRoom` và đặt người chơi tại `targetSpawnId` với góc nhìn `facingYaw` (độ, hệ tay trái Babylon.js). Bảng dưới gồm **18 cửa có hướng (9 cặp 2 chiều đối xứng hoàn toàn)**:

| `doorId` | `fromRoom` | `toRoom` | `targetSpawnId` | `facingYaw` | `lockedCondition` |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `door_ext_to_foyer` | `exterior` | `foyer` | `foyer_from_exterior` | `0°` | `none` |
| `door_foyer_to_ext` | `foyer` | `exterior` | `ext_from_foyer` | `180°` `[GIẢ ĐỊNH]` | `none` |
| `door_foyer_to_aud` | `foyer` | `auditorium` | `aud_from_foyer` | `0°` `[GIẢ ĐỊNH]` | `none` |
| `door_aud_to_foyer` | `auditorium` | `foyer` | `foyer_from_auditorium` | `180°` | `none` |
| `door_foyer_to_office` | `foyer` | `office` | `office_from_foyer` | `0°` `[GIẢ ĐỊNH]` | `flags.unlocked_backstage` |
| `door_office_to_foyer` | `office` | `foyer` | `foyer_from_office` | `180°` | `none` |
| `door_aud_to_bs` | `auditorium` | `backstage` | `bs_from_auditorium` | `0°` `[GIẢ ĐỊNH]` | `flags.talked_to_khoa && flags.heard_first_echo` *(mở `unlocked_backstage` lần đầu)* |
| `door_bs_to_aud` | `backstage` | `auditorium` | `aud_from_backstage` | `180°` `[GIẢ ĐỊNH]` | `none` |
| `door_aud_to_booth` | `auditorium` | `booth` | `booth_from_auditorium` | `0°` `[GIẢ ĐỊNH]` | `flags.unlocked_backstage` *(đối xứng bổ sung ở config 3D)* |
| `door_booth_to_aud` | `booth` | `auditorium` | `aud_from_booth` | `90°` `[GIẢ ĐỊNH]` | `none` |
| `door_bs_to_booth` | `backstage` | `booth` | `booth_from_backstage` | `270°` `[GIẢ ĐỊNH]` | `flags.unlocked_backstage` |
| `door_booth_to_bs` | `booth` | `backstage` | `bs_from_booth` | `90°` `[GIẢ ĐỊNH]` | `none` |
| `door_bs_to_dressing` | `backstage` | `dressing` | `dressing_from_backstage` | `90°` *(Tây → Đông)* | `flags.unlocked_backstage` |
| `door_dressing_to_bs` | `dressing` | `backstage` | `bs_from_dressing` | `270°` `[GIẢ ĐỊNH]` | `none` |
| `door_office_to_dressing` | `office` | `dressing` | `dressing_from_office` | `0°` `[GIẢ ĐỊNH]` | `flags.unlocked_backstage` |
| `door_dressing_to_office` | `dressing` | `office` | `office_from_dressing` | `180°` `[GIẢ ĐỊNH]` | `none` |
| `door_dressing_to_room13` | `dressing` | `room13` | `room13_from_dressing` | `90°` *(Tây → Đông)* | `canOpenHiddenDoor(state)` *(đủ 5 bước; sau khi mở luôn vào lại được)* |
| `door_room13_to_dressing` | `room13` | `dressing` | `dressing_from_room13` | `270°` *(nhìn về Tây)* | `none` *(mở Nhịp 1–2 / khe tiếng vọng Nhịp 3 + tự trả về khi hết 45s)* |

> **Xử lý lệch dữ liệu với `js/data.js` (KHÔNG sửa `js/data.js` để tránh gãy test):**
> - **`booth ↔ auditorium`:** `SCENES.booth.exits` đã có `'auditorium'` (và `renderMapSvg` có nối), nhưng `SCENES.auditorium.exits` chưa liệt kê `'booth'`. Xử lý bổ sung cửa đối xứng `door_aud_to_booth` ở **lớp cấu hình cửa 3D riêng biệt**.
> - **`foyer ↔ backstage`:** Đã chốt **bỏ cửa vật lý** ở bản 3D; chỉ cần không khai báo cặp `doorId` này trong cấu hình cửa 3D (giữ nguyên `js/data.js`).

## 3. Sơ đồ ASCII luồng chuyển cảnh (8 khu vực)

*(Sơ đồ biểu diễn đồ thị chuyển cảnh logic giữa các phòng nạp riêng, không căn chỉnh hình học chung 8 phòng.)*

```text
  [Ngoài phố] ◄──► [Sảnh] ◄──► [Khán phòng] ◄═[K+E]═► [Hậu trường]
                      ▲             ▲                    ▲    ▲
                      │             │                    │    │
                   [BS]          [3D]                 [BS]    └═[BS]═► [Phòng hóa trang]
                      │       (aud→booth)                │             (12.8 m, Tây→Đông)
                      ▼             ▼                    ▼                 ▲         ▲
                 [Văn phòng]   [Phòng điều khiển] ◄──────┘                 │         ║ [5 bước /
                      ▲                                                    │         ║  Gương nứt]
                      └───────────────────────[BS]─────────────────────────┘         ║ (+3.2 m)
                                                                                     ▼
                                                                                [Phòng 13]
                                                                        (tiếng vọng 00:13 • 45s)

Chú thích điều kiện:
  ◄──►        Cửa 2 chiều mở sẵn (none)
  ◄═[K+E]═►   Vào từ Khán phòng cần talked_to_khoa && heard_first_echo (về: none)
  ◄═[BS]═►    Chiều vào yêu cầu flags.unlocked_backstage (chiều về: none)
  ◄┄[3D]┄►    Chiều aud → booth bổ sung ở config 3D để đối xứng với booth → aud trong data.js (booth → aud: none)
  ◄══►        Cổng gương ẩn canOpenHiddenDoor(state) — chiều thoát luôn mở (none)
  Lưu ý 3D:   Bỏ cửa vật lý Sảnh ↔ Hậu trường ở bản 3D (giữ nguyên js/data.js)
```

### Chuyển cảnh & trạng thái đặc biệt
- **Phòng 13 (`room13`):** Vào qua tương tác **Gương nứt (`dr_mirror`)** trên vách Đông `dressing` (không phải cửa bản lề thường). Hệ thống **tự động lưu (`auto-save`)** trước khi nạp cảnh và kích hoạt đếm ngược **Tiếng vọng `00:13` (`45 giây / 3 nhịp`)**:
  - Nhịp 1 (`45–31s`): cửa lối ra vách Tây mở.
  - Nhịp 2 (`30–16s`): bóng Phúc thoáng hiện trong gương nứt.
  - Nhịp 3 (`15–0s`): cửa lối ra biến mất thành tường liền mạch nhưng vẫn giữ vùng trigger thoát *“khe tiếng vọng”*.
  - Hết `45s` tự chuyển cảnh an toàn về `dressing` tại `dressing_from_room13` (`facingYaw: 270°`), không softlock, luôn quay lại được. Khi nạp bản lưu bị gián đoạn giữa chừng, giữ nguyên hành vi `deserializeState` (`echoActive: false`) để tránh kẹt đồng hồ.
- **Ngoài phố (`exterior`):** Cảnh ngoại thất độc lập (skybox đêm / sương mù riêng). Khi đã có vé tàu (`flags.found_train_ticket`), bật biến thể Chương 5 hiển thị biển chỉ dẫn **Hướng Ga Bạch Liễu (`ext_bachlieu`)** và nút mở **Bảng suy luận cuối** khi `canOpenDeductionBoard(state)` đạt điều kiện (handoff sang Tập 2).
- **Phòng điều khiển (`booth`):** Nạp với sàn cục bộ `y = 0.00 m`; thể hiện cảm giác **tầng lửng** qua chuyển cảnh cầu thang kỹ thuật và ô kính quan sát nhìn xuống khung cảnh Khán phòng (backdrop/proxy view).

## 4. Giả định còn lại & 5 quyết định đã chốt

### Danh sách chi tiết `[GIẢ ĐỊNH]` còn lại
- **Chiều sâu & biên khuất Sảnh:** Chiều sâu `7.0 m` nội suy từ `HFOV ≈ 65°`; toàn bộ vách Nam (`z = 0.00 m`), cửa chính `1.60 × 2.10 m`, và 2 biên tường Tây/Đông ngoài khung `foyer.png`.
- **Tọa độ emitter xuyên tường tại Sảnh:** Điểm `(-3.00, 1.80, 12.00)` cho tiếng gõ giả của Khoa phía sau vách Bắc/Tây-Bắc Sảnh là `[GIẢ ĐỊNH]` ban đầu, cần tinh chỉnh độ lọc và suy giảm khoảng cách khi thử âm thanh Babylon.js.
- **7 phòng còn lại (`exterior`, `auditorium`, `backstage`, `booth`, `dressing`, `office`, `room13`):** Chưa mở 7 ảnh nền PNG tương ứng, nên kích thước, tọa độ `spawnPoints` cụ thể và các `facingYaw` gắn nhãn `[GIẢ ĐỊNH]` ở Mục 2 sẽ được chốt theo từng phòng khi dựng phòng hộp.

### 5 quyết định đã chốt (khóa trước khi dựng phòng hộp)
1. **Rèm trái (nguồn tiếng gõ của Khoa):** Giữ đúng canon ở **Khán phòng (`auditorium`)**. Chặng 1 tại Sảnh không dựng rèm trái; dùng **nguồn âm thanh lọc xuyên tường** đặt phía sau vách Bắc/Tây-Bắc.
2. **Lối đi thẳng `Sảnh ↔ Hậu trường`:** **Bỏ cửa vật lý** ở bản 3D; không xóa trong `js/data.js` để tránh làm gãy test cũ.
3. **Phòng điều khiển (`booth`):** Dựng với **sàn cục bộ `y = 0.00 m`**; thể hiện tầng lửng qua chuyển cảnh và ô kính quan sát.
4. **Phòng hộp Sảnh (`foyer`):** **Giữ ngay tường giật cấp `0.80 m`** (cánh Bảng thông báo / Quầy vé) và hốc cửa Văn phòng góc Đông-Bắc.
5. **Hành lang `dressing` (`12.8 m`) → `room13` (`+3.2 m`):** Chạy theo **trục Tây → Đông (`+X`)** (tổng `16.0 m`, gương nứt ở vách Đông `dressing`, cửa lối ra ở vách Tây `room13`).

# GDD — Hồ Sơ 13 • Tập 3: Đài Khuya

> **Trạng thái nguồn:** **Đề xuất thiết kế hoàn chỉnh cho Tập 3 — chưa triển khai mã nguồn hay tài nguyên đồ họa/âm thanh.**
> Tài liệu được dựng đối chiếu từ PDF master ([Ke_hoach_thuc_hien_series_Ho_So_13_Master.pdf](../Ke_hoach_thuc_hien_series_Ho_So_13_Master.pdf)), [GDD_Tap_1.md](GDD_Tap_1.md), [Script_Tap_1.md](Script_Tap_1.md), [GDD_Tap_2.md](GDD_Tap_2.md) và [Script_Tap_2.md](Script_Tap_2.md).
> **Quy ước nhãn:** Mọi chi tiết mở rộng ngoài PDF master đều gắn nhãn **`[Đề xuất]`**. Phạm vi khóa cứng ở **Tập 3 — Đài Khuya**; không sửa Tập 1–2, không tiết lộ lời giải Tập 4–6 trước hạn, không xác nhận số phận Phúc.

---

## 1. Premise một trang

- **Thể loại:** Phiêu lưu điều tra kinh dị 2D trỏ và bấm, tiếng Việt, 100% offline, không máu me.
- **Đầu mối duy nhất từ Tập 2:** Tần số **`FM 91.3 • Kênh Đêm`** ghi trên phiếu hành khách `ev2_radio_slip` (cùng đài không pin `ev2_dead_radio`) thu được trong Toa tàu cuối ở Ga Bạch Liễu.
- **Bối cảnh `[Đề xuất]`:** Khu phòng máy analog cũ của **Đài Khuya (`FM 91.3 • Kênh Đêm`)** tại thị trấn Vọng Lâm, đêm **16/11/2026** (một đêm sau vụ Ga Bạch Liễu, cách đêm mất điện 13 phút `14–15/11/2013` đúng 13 năm). Toàn bộ khu phòng máy analog đã bị cắt điện lưới từ năm 2022 và sắp bị thanh lý kho băng cũ vào tuần tới.
- **Hiện tượng mở đầu:** Từ khu phòng máy đã cắt điện lưới, chương trình `FM 91.3 • Kênh Đêm` vẫn phát sóng gần nửa đêm; đồng hồ studio dừng đúng `00:13`; hành lang phát ra **ba tiếng gõ khô, đều, cố định hướng** (từ góc loa trái), trong khi phía sau lớp kính phòng thu thỉnh thoảng xuất hiện **tiếng vọng `00:13` lan rộng, không xác định được hướng**.
- **Cảm xúc chủ đạo:** Tĩnh lặng ngột ngạt của phòng thu cách âm, lạnh lẽo và hoài nghi qua tạp âm sóng FM, băng từ analog cũ và khoảng vênh giữa ký ức người sống với dữ liệu kỹ thuật.
- **Tỷ trọng thiết kế:** ~75% vụ án địa phương tại Đài Khuya (bộ phát pin 2026, ca trực quá giờ 2013, cuộn băng `Reel #13` bị gạch sổ), ~25% mạch lớn series (motif tín hiệu ba nhịp trong bản phát 2013, dấu 13 nét cạnh mục bị gỡ, móc nối Kho Lưu Trữ).
- **Sự thật hai lớp + lớp hiện tượng `00:13` (`[Đề xuất]` khớp canon):**
  1. **Lớp con người năm 2026:** **Dũng (31 tuổi, kỹ thuật viên bảo trì kiêm người làm podcast địa phương)** sợ kho băng analog giai đoạn 2005–2015 bị thanh lý tuần tới nên muốn dựng câu chuyện *"Đài Ma 91.3"* nhằm ép cơ quan quản lý và kho lưu trữ hoãn thanh lý. Bốn đêm liên tiếp (`12–15/11/2026`, lúc `23:50`), Dũng quẹt thẻ bảo trì vào Phòng Điều Khiển, lắp **bộ phát FM mini chạy pin sạc** phát tệp âm thanh số WAV `44.1 kHz` và đấu **loa kiểm âm hành lang** phát **ba tiếng gõ khô, đều, cố định một hướng**. Thiết bị của Dũng **không** giải thích được tín hiệu `00:13` khi đã tháo pin/cắt điện lưới hay bản phát lưu kiểm năm 2013.
  2. **Lớp con người năm 2013:** Đêm 14 rạng sáng 15/11/2013, toàn khu mất điện `00:13–00:26`. **Bà Lan (49 tuổi, cựu phát thanh viên Kênh Đêm)** ban đầu khai đã rời đài lúc `00:13` khi mất điện, nhưng thực tế ở lại tới `00:32` và nghe **nhịp ba tiếng vang rộng không rõ hướng** cùng một đoạn giọng nói nhiễu nặng qua tai nghe không nguồn lúc `00:19` (bà không nhìn thấy ai và không thể nhận diện giọng ai). Sau `00:26`, **Ông Sơn (60 tuổi, cựu Trưởng kỹ thuật phát sóng)** sợ bị thanh tra tần số xử phạt vì sóng mang ngược trái phép nên rút cuộn băng lưu kiểm **`Reel #13`**, gạch dòng `#13` trong sổ kiểm kê ghi khống *"đã hủy"* (cạnh lề hằn sẵn **dấu 13 nét**), rồi cất vỏ băng và biên bản vào tủ khóa Phòng Máy Phát kèm ghi chú đối chiếu danh mục gửi Kho Lưu Trữ thị trấn.
  3. **Lớp hiện tượng `00:13` chưa giải thích được:** Biên bản cắt điện lưới 2022 + phép đo sau khi tháo bộ phát pin của Dũng + nhật ký cảm biến ăng-ten 2013 + cuộn băng lưu kiểm gốc **`Reel #13`** (tìm thấy trong **Buồng Thu Tĩnh `00:13`**) chứng minh:
     - Bản phát lúc `00:13` **không phải bản ghi hiện tại năm 2026**.
     - **Nhịp ba tiếng vang rộng, không xác định được hướng** đã xuất hiện từ bản phát năm 2013 (nối motif tín hiệu ba nhịp về lịch sử, nhưng **không** chứng minh Khoa ở Tập 1 hay Dũng ở Tập 3 tạo ra tiếng vọng thật).
     - Đoạn thoại trong băng bị nhiễu nặng; có một vài nhịp ngắt/từ khóa rời gợi liên hệ bề mặt với bản sao phổ sóng băng Tập 1, nhưng **không đủ chứng cứ và tuyệt đối không xác nhận giọng nói này là Phúc**.
- **Lời giải địa phương (Closure):** Khép trọn nguồn phát sóng trái phép 2026 của Dũng (tách hẳn âm gõ giả có hướng khỏi tiếng vọng thật không rõ hướng), làm rõ lời khai giấu chuyện năm 2013 của bà Lan (kèm giới hạn trí nhớ) và hành vi gạch sổ, cất giấu băng `Reel #13` của ông Sơn.
- **Móc nối duy nhất sang Tập 4 (Kho Lưu Trữ):** Cuối tín hiệu cuộn băng `Reel #13` và phiếu đính kèm mang dấu 13 nét lộ ra **mã ngăn hồ sơ `KLT-13B`** tại **Kho Lưu Trữ thị trấn** (`[Đề xuất]` cho mã cụ thể `KLT-13B`).

> **Ranh giới canon bắt buộc giữ ở Tập 3:** Không xác nhận giọng nói là Phúc; không xác nhận Phúc đã lên tàu, còn sống hay đã chết; không xác nhận dòng `#13` bị xóa ở Ga Bạch Liễu là Phúc; **không** giải nghĩa/payoff dấu 13 nét tại Tập 3 (để dành Tập 4).

---

## 2. Canon Timeline (Tập 1 + Tập 2 + Tập 3)

| Ngày / Giờ | Địa điểm | Sự kiện | Nhân vật có mặt | Ai biết gì | Mức độ xác nhận | Nguồn / Nhãn |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **2009** | Nhà Hát Màn Đen | Bản vẽ gốc lưu trữ có 13 phòng hóa trang (hành lang 16 m). | Lưu trữ | Bản vẽ gốc ghi nhận Phòng 13. | **Đã xác nhận** | Canon Tập 1 (`ev_old_plan`) |
| **14/11/2013, 23:58** | Nhà Hát Màn Đen | Buổi diễn cuối kết thúc sớm sau khi hệ thống âm thanh phát giọng lạ. | Phúc, Vân, đội diễn | Mốc hạ màn sớm. | **Đã xác nhận** | Canon Tập 1 (`ev_program`) |
| **15/11/2013, 00:10** | Nhà Hát Màn Đen | Vân ký nháy lịch tập sau nửa đêm. | Vân | Vân vẫn còn ở nhà hát sau 23:58. | **Đã xác nhận** | Canon Tập 1 (`ev_rehearsal_schedule`) |
| **15/11/2013, 00:13–00:26** | Vọng Lâm & Ga Bạch Liễu | Mất điện toàn khu 13 phút. Nhà hát: Vân khai nghe gọi (~00:17) và thấy Phúc qua cửa lạ (~00:20). Ga: cảm biến ray 2 báo có toa dừng khi mất nguồn; Tùng khai nghe tiếng phanh tàu trên sân ga trống. | Vân, Phúc (nhà hát); Tùng, Minh (ga) | Mỗi nhân chứng chỉ biết phần tại vị trí mình. | **Đã xác nhận** (mất điện, cảm biến ray) / **Lời khai** (Vân, Tùng) | Canon Tập 1–2 |
| **15/11/2013, 00:13–00:26** | Đài Khuya — Phòng Điều Khiển & Máy Phát | Điện lưới sập lúc `00:13`; cảm biến ăng-ten ghi nhận sóng mang ngược không nguồn trên **`FM 91.3`**. Lúc **`00:19`**, bà Lan nghe nhịp ba tiếng vang rộng không rõ hướng và giọng nói nhiễu nặng qua tai nghe không nguồn. | Lan, Sơn | Sơn biết có sóng mang ngược bất thường; Lan biết mình nghe âm thanh lạ lúc `00:19` nhưng không thấy ai, không rõ người nói. | **Đã xác nhận** (sóng mang ngược qua `ev3_tx_log_2013`) / **Lời khai** (trải nghiệm Lan qua `ev3_studio_fault_slip`) | `[Đề xuất]` |
| **15/11/2013, 00:26–00:32** | Đài Khuya — Phòng Điều Khiển | Nguồn điện trở lại lúc `00:26`; bà Lan ký chốt ca lúc **`00:32`**; ông Sơn rút cuộn băng lưu kiểm **`Reel #13`**. | Lan, Sơn | Lan biết giờ ký chốt; Sơn giữ cuộn băng lưu kiểm. | **Đã xác nhận** | `[Đề xuất]` (`ev3_broadcast_log_2013`, `ev3_son_removal_memo`) |
| **15/11/2013, 00:52** | Ga Bạch Liễu — Ray số 1 | Chuyến tàu cuối thật vào ga trễ; ông Tùng bấm kìm `BL-02` thu 12 cuống vé; không có vé ghế 13. | Tùng, Minh | Vé ghế 13 chưa từng qua kìm bấm tại ga. | **Đã xác nhận** | Canon Tập 2 (`ev2_punch_register`, `ev2_signal_log_2013`) |
| **Sau 00:52, 15/11/2013** | Ga Bạch Liễu — Phòng trực ga | Ông Minh cạo xóa dòng `#13`, sửa tổng `13 → 12`, cất phiếu dấu 13 nét vào hộc thép. | Minh | Minh không biết tên thật người ở dòng `#13`. | **Đã xác nhận** | Canon Tập 2 (`ev2_passenger_ledger`, `ev2_minh_memo`, `ev2_archive_stub`) |
| **Sáng 15/11/2013** | Đài Khuya — Kho Băng & Phòng Máy Phát | Ông Sơn gạch dòng `#13` trong sổ kiểm kê ghi khống *"đã hủy"*, cất vỏ băng & biên bản vào tủ máy phát, nhắc gửi danh mục đối chiếu về Kho Lưu Trữ thị trấn. | Sơn | Sơn biết băng chưa bị hủy vật lý; không biết người nói là ai hay ý nghĩa dấu 13 nét cạnh lề sổ. | **Đã xác nhận** | `[Đề xuất]` (`ev3_tape_inventory_2013`, `ev3_son_removal_memo`, `ev3_reel13_casing`) |
| **Sau đêm đó (2013)** | Nhà Hát Màn Đen | Hòa cho bịt Phòng 13, sửa sơ đồ còn 12 phòng (12,8 m); ghi hồ sơ Phúc "đã rời thị trấn". | Hòa | Hòa không biết vé tàu đi Bạch Liễu hay Đài Khuya. | **Đã xác nhận** | Canon Tập 1 (`ev_hoa_letter`, `ev_seal_record`) |
| **2022** | Đài Khuya — Khu máy analog | Toàn bộ khu phòng máy analog cũ bị cắt điện lưới và ngừng vận hành phát sóng chính thức. | Đơn vị điện lực / quản lý đài | Khu phòng máy không còn điện lưới. | **Đã xác nhận** | `[Đề xuất]` (`ev3_power_isolation_cert`) |
| **14/11/2026** | Nhà Hát Màn Đen | Điều tra viên khép trò dàn dựng của Khoa & che giấu của Hòa; tìm thấy vé ghế 13 chưa rõ đã lên tàu hay chưa. | Điều tra viên, Khoa, Hòa, Vân | Đầu mối sang ga là vé ghế 13 đi Bạch Liễu. | **Đã xác nhận** | Canon Tập 1 |
| **12–14/11/2026, ~23:54** | Ga Bạch Liễu — Trạm gác ghi | Ba đêm liên tiếp, Linh kéo cần cơ khí S-2 chuyển đỏ buộc tàu dừng ngoài lịch. | Linh | Linh không tạo ra hiện tượng `00:13` ray 2. | **Đã xác nhận** | Canon Tập 2 |
| **12–15/11/2026, 23:40–23:50** | Đài Khuya — Phòng Điều Khiển & Hành lang | Bốn đêm liên tiếp, Dũng quẹt thẻ bảo trì vào phòng kỹ thuật, chạy bộ phát FM pin (tệp WAV `44.1 kHz` lúc `23:50`) và loa kiểm âm hành lang phát ba tiếng gõ khô có hướng. | Dũng | Dũng biết trò phát `23:50` do mình dựng; không tạo được tín hiệu `00:13`. | **Đã xác nhận** | `[Đề xuất]` (`ev3_access_log_2026`, `ev3_mini_transmitter`, `ev3_corridor_speaker`) |
| **15/11/2026, đêm** | Ga Bạch Liễu | Điều tra viên khép vụ việc tại ga, thu phiếu `ev2_radio_slip` mang mã duy nhất **`FM 91.3 • Kênh Đêm`**. | Điều tra viên, Linh, Tùng, Minh | Không ai tại ga biết danh tính dòng `#13`. | **Đã xác nhận** | Canon Tập 2 |
| **16/11/2026, đêm** | Đài Khuya | Điều tra viên theo đầu mối duy nhất `FM 91.3 • Kênh Đêm`, đối chất Dũng–Lan–Sơn, thu và giải lọc `Reel #13` trong Buồng Thu Tĩnh `00:13`, lộ mã ngăn **`KLT-13B`**. | Điều tra viên, Dũng, Lan, Sơn | Khép vụ việc 2026 & 2013 tại đài; giữ mở danh tính giọng nói và dấu 13 nét. | **Đã xác nhận** (phạm vi Tập 3) | `[Đề xuất]` |
| **Chưa xác định (2013–2026)** | Chưa xác định | Danh tính giọng nói trong `Reel #13`; danh tính dòng `#13` ở Bạch Liễu; Phúc đã lên tàu chưa, còn sống hay đã chết; ý nghĩa cuối của dấu 13 nét. | Không rõ | Cố ý để mở theo canon. | **Chưa biết** | Canon Series + Tập 3 |

---

## 3. Sổ Canon Cập Nhật (theo PDF master §4)

### 3.1. Phân loại sự thật 4 mức & Giả thuyết đã bị bác bỏ

| Mức độ | Mục ghi nhận tại Tập 3 |
| :--- | :--- |
| **Đã xác nhận** (`confirmed`) | • Đầu mối duy nhất từ Tập 2 là tần số `FM 91.3 • Kênh Đêm`.<br>• Khu phòng máy analog Đài Khuya đã cắt điện lưới từ năm 2022 (`ev3_power_isolation_cert`).<br>• Dũng vào phòng kỹ thuật `12–15/11/2026`, chạy bộ phát FM pin phát WAV `44.1 kHz` lúc `23:50` và loa kiểm âm hành lang phát ba tiếng gõ khô, đều, cố định hướng trái (`ev3_corridor_speaker`, `ev3_mini_transmitter`, `ev3_access_log_2026`).<br>• Bà Lan ký chốt ca đêm 15/11/2013 lúc `00:32` (`ev3_broadcast_log_2013`).<br>• Cảm biến ăng-ten ghi nhận sóng mang ngược không nguồn trên `FM 91.3` lúc `00:13–00:26` ngày 15/11/2013 (`ev3_tx_log_2013`).<br>• Ông Sơn rút cuộn băng `Reel #13`, gạch dòng `#13` thành *"đã hủy"* và cất vỏ/biên bản vào tủ máy phát (`ev3_tape_inventory_2013`, `ev3_son_removal_memo`, `ev3_reel13_casing`).<br>• Bản phát `00:13` trên `Reel #13` chứa nhịp ba tiếng vang rộng không rõ hướng có từ năm 2013 và kết thúc bằng mã ngăn **`KLT-13B`** tại Kho Lưu Trữ thị trấn (`ev3_reel13_tape`, `ev3_archive_code_slip`). |
| **Lời khai** (`testimony`) | • Lý do tình cảm của Dũng (muốn giữ kho băng khỏi thanh lý) — *bổ sung động cơ, không xóa trách nhiệm phát sóng trái phép*.<br>• Bà Lan nghe nhịp ba tiếng vang rộng và giọng nói nhiễu qua tai nghe không nguồn lúc `00:19` — *không thấy ai, không nhận ra giọng ai*.<br>• Ông Sơn giấu băng vì sợ thanh tra tần số xử phạt — *khẳng định không biết người nói là ai và không biết ai gạch dấu 13 nét*.<br>• Ghi chú bàn giao của Khoa từ Tập 1→2→3 — *không mặc định đáng tin, phải kiểm chứng độc lập*. |
| **Giả thuyết** (`hypothesis`) | • Đoạn thoại nhiễu nặng trên `Reel #13` có nhịp ngắt/từ khóa rời tương đồng bề mặt với bản sao phổ sóng băng Tập 1 (`ev3_handoff_packet`), gợi khả năng hai bản ghi liên quan cùng sự kiện đêm 14–15/11/2013 — **chưa đủ chứng cứ xác định cùng một người nói**. |
| **Chưa biết** (`unknown`) | • Danh tính giọng nói trong đoạn thoại nhiễu của `Reel #13` (không xác nhận là Phúc).<br>• Người ở dòng `#13` bị xóa tại Ga Bạch Liễu có phải Phúc hay không.<br>• Phúc có lên tàu không, còn sống hay đã chết.<br>• Ý nghĩa cuối cùng của dấu 13 nét (để dành Tập 4).<br>• Cơ chế siêu nhiên tạo ra sóng mang ngược `00:13` và Buồng Thu Tĩnh (để dành Tập 6). |

**Giả thuyết đã bị chứng cứ bác bỏ:**
- ~~"Dũng tạo ra toàn bộ hiện tượng phát thanh `FM 91.3` lúc `00:13`."~~ → Bác bỏ bởi `ev3_power_isolation_cert`, `ev3_tx_log_2013`, `ev3_reel13_tape` và đặc tính âm thanh (WAV `44.1 kHz` / loa định hướng trái vs tiếng vọng không định hướng).
- ~~"Bà Lan đã rời đài ngay lúc `00:13` khi mất điện."~~ → Bác bỏ bởi chữ ký chốt ca `00:32` (`ev3_broadcast_log_2013`) và phiếu báo lỗi `00:19` (`ev3_studio_fault_slip`).
- ~~"Cuộn băng lưu kiểm `Reel #13` đã bị hủy năm 2013."~~ → Bác bỏ bởi `ev3_son_removal_memo`, `ev3_reel13_casing` và chính cuộn băng gốc `ev3_reel13_tape`.
- ~~"Giọng nói trong chương trình phát thanh chứng minh Phúc còn sống / đang ở Đài Khuya."~~ → Bác bỏ về mặt phương pháp luận: tín hiệu méo nặng, không có mẫu giọng xác thực độc lập hay bằng chứng hiện diện vật lý.
- ~~"Khoa (Tập 1) tạo ra tiếng vọng thật vì cũng có tín hiệu ba nhịp."~~ → Bác bỏ: nhịp ba tiếng đã xuất hiện trong bản phát lưu kiểm năm 2013 (`ev3_reel13_tape`) với đặc tính vang rộng không định hướng, khác hẳn loa gõ khô có hướng của Khoa.

### 3.2. Bảng kiến thức nhân vật

| Nhân vật | Biết gì | Biết từ đâu | Đã nói gì ban đầu | Đang che giấu gì | Giới hạn không biết |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dũng** (31t) `[Đề xuất]` | Cách chạy bộ phát FM pin `23:50`, đấu loa kiểm âm hành lang; lịch thanh lý kho băng tuần tới. | Công việc bảo trì & tự lắp đặt `12–15/11/2026`. | Đổ cho *"Đài Ma 91.3"* tự phát sóng, phủ nhận động vào phòng điều khiển. | Chính mình lắp bộ phát pin `23:50` và loa gõ khô hành lang để câu chuyện được chú ý. | Không biết chuyện gạch sổ `Reel #13` năm 2013, không tạo được tín hiệu `00:13`, không biết mã `KLT-13B`. |
| **Bà Lan** (49t) `[Đề xuất]` | Thực tế ở lại đến `00:32` đêm 15/11/2013; nghe nhịp ba tiếng vang rộng và giọng nhiễu lúc `00:19` qua tai nghe không nguồn. | Trực tiếp làm ca đêm 14–15/11/2013. | Khai rời đài ngay lúc `00:13` khi sập nguồn, không nghe thấy gì khác thường. | Sợ bị quy trách nhiệm phát sóng lỗi và sợ bị coi là bịa chuyện nên giấu phiếu lỗi `00:19`. | Không nhìn thấy ai trong buồng thu, **không** nhận diện được giọng nói, không biết ông Sơn cất băng ở đâu. |
| **Ông Sơn** (60t) `[Đề xuất]` | Đã rút cuộn `Reel #13`, gạch sổ ghi *"đã hủy"*, cất vỏ/biên bản vào tủ máy phát và gửi danh mục về Kho Lưu Trữ. | Trực tiếp ký biên bản kỹ thuật sáng 15/11/2013. | Khẳng định sổ kiểm kê đúng, băng `#13` đã hủy từ 2013, không còn bản lưu nào. | Giấu băng/biên bản vì sợ bị thanh tra tần số phạt do sóng mang ngược lúc mất điện. | Không biết danh tính người nói trong băng, không biết Phúc là ai, không biết ý nghĩa dấu 13 nét. |
| **Khoa** (gián tiếp) | Ghi chú bàn giao từ vụ Tập 1 (tình trạng băng gốc `ev_phuc_tape` còn ở Nhà Hát Màn Đen). | Hồ sơ bàn giao Tập 1→2→3. | Chỉ xuất hiện qua ghi chú giấy; không mặc định đáng tin. | Không tham gia vụ Đài Khuya. | Không biết gì về Dũng, Lan, Sơn hay `KLT-13B`. |
| **Phúc** (vắng mặt) | — | — | — | — | Số phận hoàn toàn mở; cấm nhân vật nói chắc về anh. |

### 3.3. Kiểm chứng ≥2 manh mối độc lập cho 6 kết luận lớn

| # | Kết luận lớn | Manh mối độc lập 1 | Manh mối độc lập 2 | Manh mối bổ trợ (nếu có) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | Dũng dựng phát sóng giả `23:50` & âm gõ khô hành lang năm 2026 | `ev3_mini_transmitter` (bộ phát FM pin + WAV `44.1 kHz` hẹn `23:50`) | `ev3_access_log_2026` (sổ thẻ quẹt `12–15/11/2026` đúng tên Dũng) | `ev3_corridor_speaker` (dây loa mới, gõ khô hướng trái) |
| 2 | Bà Lan ở lại quá nửa đêm và nghe âm thanh lạ lúc `00:19` | `ev3_broadcast_log_2013` (chữ ký chốt ca `00:32` của Lan) | `ev3_studio_fault_slip` (phiếu báo lỗi `00:19` viết tay của Lan) | Lời khai sửa đổi của bà Lan (nêu rõ giới hạn) |
| 3 | Ông Sơn gạch sổ kiểm kê và giấu cuộn băng `Reel #13` | `ev3_tape_inventory_2013` (dòng `#13` bị gạch *"đã hủy"*) | `ev3_son_removal_memo` (biên bản rút băng có chữ ký Sơn) | `ev3_reel13_casing` (vỏ băng còn nguyên trong tủ khóa) |
| 4 | Bản phát `00:13` không phải bản ghi 2026; tách sạch âm gõ giả có hướng và tiếng vọng thật không rõ hướng | `ev3_power_isolation_cert` (biên bản cắt lưới 2022 + đo tách nguồn sau khi tháo pin Dũng) | `ev3_tx_log_2013` (sóng mang ngược `FM 91.3` lúc `00:13–00:26` năm 2013) | `ev3_reel13_tape` (nhịp ba tiếng vang rộng 2013) + `ev3_dead_mic` |
| 5 | Không xác nhận giọng nói trên `Reel #13` là Phúc | `ev3_reel13_tape` (giọng bị méo dải tần, không định danh được người nói) | `ev3_handoff_packet` (chỉ có bản sao phổ sóng, không đủ chuẩn sinh trắc giọng nói; không có bằng chứng Phúc tới đài) | Giới hạn lời khai bà Lan (không nhìn thấy ai) |
| 6 | Đầu mối hợp lệ duy nhất sang Tập 4 là mã ngăn `KLT-13B` tại Kho Lưu Trữ thị trấn | `ev3_reel13_tape` (chuỗi mã cuối tín hiệu sau lọc nhiễu đọc ra `KLT-13B`) | `ev3_archive_code_slip` (phiếu giấy đính kèm trong Buồng Thu Tĩnh ghi `KLT-13B • Kho Lưu Trữ`) | `ev3_son_removal_memo` (nhắc gửi danh mục về Kho Lưu Trữ) |

---

## 4. Bản đồ cảnh (5 khu vực, 5 chương) `[Đề xuất]`

| Khu vực (`sceneId`) | Chương chính | Điều kiện mở | Lối đi nhanh | Nhân vật / Điểm tương tác / Vật chứng |
| :--- | :--- | :--- | :--- | :--- |
| **Hành lang & Quầy tiếp sóng Đài Khuya** (`station_lobby`) | 1, 3, 5 | Mở sẵn | `tape_archive`, `control_room` | **Dũng**, bảng thông báo thanh lý kho băng, `ev3_handoff_packet`, `ev3_studio_clock`, `ev3_corridor_speaker` (loa kiểm âm hướng trái) |
| **Kho Băng Từ & Phòng Đợi Phát Thanh** (`tape_archive`) | 1, 2 | Mở sẵn | `station_lobby`, `control_room` | **Bà Lan**, `ev3_broadcast_log_2013`, `ev3_tape_inventory_2013`, `ev3_studio_fault_slip` |
| **Phòng Điều Khiển Kênh Đêm (`FM 91.3`)** (`control_room`) | 2, 3, 5 | Đã nói chuyện Dũng + kiểm tra `ev3_studio_clock`, `ev3_corridor_speaker`, `ev3_handoff_packet` (`unlocked_tech_wing`) | `station_lobby`, `tape_archive`, `transmitter_room`, `echo_booth` | **Ông Sơn**, `ev3_mini_transmitter`, `ev3_access_log_2026`, `ev3_dung_draft` (mở ngăn sau đối chất Dũng), bàn phân tích sóng (**Câu đố 1**), cửa kính đèn `ON AIR` dẫn vào `echo_booth` |
| **Phòng Máy Phát Đã Cắt Điện** (`transmitter_room`) | 3, 4 | Theo `unlocked_tech_wing` | `control_room` | `ev3_power_isolation_cert`, bảng mạch bộ lọc (**Câu đố 2**), tủ niêm phong (sau Câu đố 2) chứa `ev3_tx_log_2013`, `ev3_son_removal_memo`, `ev3_reel13_casing` |
| **Buồng Thu Tĩnh (Tiếng vọng `00:13`)** (`echo_booth`) | 4 | Đủ 5 bước: Câu đố 1 + đối chất Dũng + sửa lời khai bà Lan + Câu đố 2 mở tủ + đối chất ông Sơn | `control_room` (luôn vào lại được, không softlock) | `ev3_dead_mic`, `ev3_reel13_tape`, `ev3_archive_code_slip`; đầu đọc băng để chạy **Câu đố 3** tại `control_room` (hoặc tab Sổ tay) |

---

## 5. Clue Graph — 16 vật chứng `[Đề xuất]`

| # | Mã (`id`) | Tên | Vị trí | Nội dung người chơi thấy | Điều chứng minh | Giới hạn chứng minh | Giả thuyết sai hợp lý | Manh mối độc lập đi kèm | Gợi ý & Payoff |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `ev3_handoff_packet` | Hồ sơ bàn giao Tập 2 & Bản sao phổ sóng băng Tập 1 | Bàn quầy tiếp sóng — Hành lang | Ghi chú chuyển tuyến `FM 91.3 • Kênh Đêm` từ Ga Bạch Liễu; lời nhắc từ hồ sơ Tập 1 của Khoa (gắn cảnh báo phải tự kiểm chứng độc lập); **bản sao phổ sóng** trích từ `ev_phuc_tape` (ghi rõ bản gốc vẫn ở Phòng 13 nhà hát). | Nối liên tục từ Tập 2 sang Tập 3 mà không tạo bản trùng lặp phi lý; tạo mốc tham chiếu đối chiếu phổ sóng. | **Không** phải mẫu giám định giọng nói chuẩn; không chứng minh người nói trong Tập 3 là Phúc. | Nếu có cụm từ giống thì chắc chắn giọng phát thanh là Phúc. | `ev3_reel13_tape` | Mở `unlocked_tech_wing`; kiểm soát bẫy quy chụp Phúc ở Câu đố 3–5 |
| 2 | `ev3_studio_clock` | Đồng hồ studio `00:13` | Tường hành lang | Đồng hồ kim điện tử studio dừng cứng ở `00:13`, kính nguyên vẹn, bên trong không còn điện lưới. | Mốc `00:13` lặp lại giống Nhà Hát Màn Đen và Ga Bạch Liễu. | Không tự giải thích nguồn gốc chương trình phát thanh. | Dũng chỉnh đồng hồ treo tường để dọa người tới kiểm tra. | `ev3_power_isolation_cert`, `ev3_tx_log_2013` | Mở `unlocked_tech_wing`; khóa mốc `00:13` |
| 3 | `ev3_corridor_speaker` | Loa kiểm âm hành lang & dây mới | Góc trần trái hành lang | Chiếc loa kiểm âm nối dây đồng còn mới về phía phòng kỹ thuật; phát **ba tiếng gõ khô, đều nhịp, cố định một hướng (góc trái)**. | Xác nhận có nguồn âm gõ nhân tạo **có hướng** đang hoạt động năm 2026. | Không giải thích tiếng vọng `00:13` lan rộng không xác định được hướng sau kính phòng thu. | Mọi tiếng ba nhịp ở đài (và nhà hát) đều phát từ cái loa này. | `ev3_mini_transmitter`, `ev3_access_log_2026` | Câu đố 1 & đối chất Dũng |
| 4 | `ev3_broadcast_log_2013` | Nhật ký phát sóng 14–15/11/2013 | Kệ hồ sơ — Kho Băng | Trang trực đêm 14–15/11/2013 ghi mất điện `00:13`, có điện `00:26`, kèm chữ ký chốt ca của bà Lan lúc **`00:32`**. | Bác bỏ lời khai ban đầu rằng bà Lan rời đài lúc `00:13`. | Không ghi rõ bà Lan đã nghe gì hay thấy ai trong 13 phút mất điện. | Bà Lan ở lại vì tham gia phát sóng trái phép cùng ông Sơn. | `ev3_studio_fault_slip` | Mở nhánh `lan_first` và đối chất bà Lan |
| 5 | `ev3_tape_inventory_2013` | Sổ kiểm kê băng từ 2013 | Bàn mục lục — Kho Băng | Dòng `#13` bị gạch bút mực đậm ghi khống *"đã hủy"*; sát lề giấy có hằn **dấu 13 nét gạch** song song. | Xác nhận có đúng một cuộn băng lưu kiểm bị gạch bỏ khỏi sổ năm 2013, gắn cạnh motif dấu 13 nét. | Chưa chứng minh băng thực sự đã hủy; **chưa** giải thích ý nghĩa dấu 13 nét (để Tập 4). | Cuộn băng `#13` đã bị tiêu hủy vĩnh viễn. | `ev3_son_removal_memo`, `ev3_reel13_casing` | Mở đối chất ông Sơn |
| 6 | `ev3_studio_fault_slip` | Phiếu báo lỗi phòng thu `00:19` | Ngăn bàn phòng đợi — Kho Băng | Phiếu nháp viết tay bà Lan (chưa nộp): *"00:19, không nguồn. Ba tiếng vang khắp buồng, không biết hướng nào. Có giọng nói nhiễu qua tai nghe — không thấy ai, không rõ ai."* | Khớp độc lập với mốc `00:19` và củng cố tính xác thực của âm vọng không định hướng năm 2013. | Là ghi chép cá nhân / **Lời khai**; không xác định được danh tính giọng nói. | Bà Lan nhận ra giọng Phúc nên giấu phiếu đi. | `ev3_broadcast_log_2013`, `ev3_tx_log_2013` | Đối chất bà Lan & khóa mốc `00:19` |
| 7 | `ev3_mini_transmitter` | Bộ phát FM mini pin sạc | Gầm bàn — Phòng Điều Khiển | Bộ phát mini còn đèn báo pin yếu, cắm thẻ nhớ chứa tệp **WAV `44.1 kHz`** cài hẹn giờ **`23:50`**, câu nối với dây loa kiểm âm hành lang. | Chứng minh trực tiếp bản phát lúc `23:50` năm 2026 là tệp số hiện tại chạy bằng pin. | Không giải thích tín hiệu `00:13` vẫn xuất hiện khi đã tháo pin hay sóng mang 2013. | Bộ phát pin này tạo ra cả hiện tượng `00:13`. | `ev3_access_log_2026`, `ev3_corridor_speaker` | Câu đố 1 & đối chất Dũng |
| 8 | `ev3_access_log_2026` | Sổ thẻ ra vào phòng kỹ thuật 2026 | Tủ bảo mật — Phòng Điều Khiển | Nhật ký quẹt thẻ từ ngày `12–15/11/2026` trong khung `23:40–23:55` đều ghi mã thẻ bảo trì của **Dũng**. | Gắn trực tiếp Dũng với quyền tiếp cận và thời điểm lắp đặt/vận hành bộ phát `23:50`. | Không chứng minh Dũng có liên quan đến việc gạch sổ năm 2013. | Ông Sơn lẻn vào lắp bộ phát để đổ cho Dũng. | `ev3_mini_transmitter`, `ev3_corridor_speaker` | Đối chất Dũng |
| 9 | `ev3_dung_draft` | Ghi chú podcast & đơn hoãn thanh lý | Ngăn khóa bàn Dũng (mở sau đối chất) | Bản nháp kịch bản *"Đài Ma 91.3"* và lá đơn xin giữ lại kho băng analog 2005–2015 bị đóng dấu từ chối. | Giải thích động cơ đời thực của Dũng (chiều sâu nhân vật). | Không xóa trách nhiệm thao túng và phát sóng trái phép; không thay thế chứng cứ kỹ thuật. | Động cơ giữ di sản biến việc giả mạo của Dũng thành vô hại. | `ev3_mini_transmitter`, `ev3_access_log_2026` | Chiều sâu cung nhân vật Dũng |
| 10 | `ev3_power_isolation_cert` | Biên bản cắt điện lưới 2022 & Phiếu đo tách nguồn | Tường kỹ thuật — Phòng Máy Phát | Xác nhận cắt điện lưới từ 2022; mục đo bổ sung đêm nay ghi: *sau khi tháo bộ phát pin Dũng, đồng hồ đo vẫn bắt xung ngắn trên `FM 91.3` lúc `00:13`*. | Loại trừ giả thuyết cả điện lưới cũ lẫn bộ phát pin Dũng tạo ra tín hiệu `00:13`. | Không nêu cơ chế vật lý/siêu nhiên tạo ra xung `00:13`. | Dũng giấu thêm bộ phát pin thứ hai ở đâu đó. | `ev3_tx_log_2013`, `ev3_dead_mic` | Mở Câu đố 2 & tách lớp siêu nhiên |
| 11 | `ev3_tx_log_2013` | Nhật ký cảm biến ăng-ten 2013 | Tủ niêm phong — Phòng Máy Phát | Băng in tự động đêm 14–15/11/2013: `00:13` sập điện tổng; `00:13–00:26` **sóng mang ngược không nguồn trên `FM 91.3`**; `00:26` điện trở lại. | Chứng minh độc lập hiện tượng phát ngược trên `FM 91.3` đã xảy ra ngay đêm mất điện 2013. | Không ghi nội dung giọng nói hay tên người phát. | Sóng ngược là bản phát lại từ băng ghi âm năm 2026. | `ev3_power_isolation_cert`, `ev3_studio_fault_slip` | Chứng minh bản phát không phải bản ghi hiện tại |
| 12 | `ev3_son_removal_memo` | Biên bản rút băng `Reel #13` | Tủ niêm phong — Phòng Máy Phát | Văn bản tay ký tên **Sơn** sáng 15/11/2013: *"Tạm rút Reel #13 do sóng mang ngược không rõ nguồn, tránh thanh tra phạt. Đánh dấu hủy trên sổ; danh mục đối chiếu gửi về Kho Lưu Trữ thị trấn."* | Chứng minh hành vi, động cơ của ông Sơn năm 2013 và hé lộ luồng chuyển danh mục tới Kho Lưu Trữ. | Không ghi tên người nói trên băng hay mã ngăn cụ thể. | Ông Sơn làm theo chỉ đạo từ bà Hòa ở nhà hát. | `ev3_tape_inventory_2013`, `ev3_reel13_casing` | Đối chất ông Sơn |
| 13 | `ev3_reel13_casing` | Vỏ băng `Reel #13` | Tủ niêm phong — Phòng Máy Phát | Vỏ nhựa xám rỗng, tem tên người/chương trình bị cào mất, góc vỏ khắc **dấu 13 nét**, thông số kỹ thuật **`7.5 IPS`**. | Xác nhận cuộn băng còn được lưu giữ thông số (dùng cho Câu đố 3) và tiếp nối motif dấu 13 nét cạnh mục bị gỡ. | Không tự chứa cuộn từ; chưa giải nghĩa dấu 13 nét. | Tem bị cào nghĩa là tên trên tem chắc chắn là Phúc. | `ev3_tape_inventory_2013`, `ev3_son_removal_memo` | Dữ kiện tốc độ `7.5 IPS` cho Câu đố 3 |
| 14 | `ev3_dead_mic` | Micro treo không dây nguồn | Giữa Buồng Thu Tĩnh `00:13` | Micro điện động treo trần đã tháo giắc nguồn, không pin, nhưng kim VU trên bàn thu phản ứng khi tiếng vọng `00:13` tràn qua. | Tương đồng hiện tượng ở Nhà Hát Màn Đen & Ga Bạch Liễu: thiết bị không nguồn vẫn bắt tiếng vọng `00:13`. | Không xác định hướng hay người đứng trước micro. | Có ai đó đang thu âm bí mật từ phòng bên cạnh. | `ev3_power_isolation_cert`, `ev3_tx_log_2013` | Củng cố tính độc lập của hiện tượng `00:13` |
| 15 | `ev3_reel13_tape` | Cuộn băng lưu kiểm gốc `Reel #13` | Trên giá máy — Buồng Thu Tĩnh `00:13` | Cuộn băng từ analog 2013. Sau khi giải lọc (**Câu đố 3**): **(1)** nhịp ba tiếng vang rộng không rõ hướng; **(2)** đoạn thoại nhiễu nặng nhắc phòng máy mất điện/chuyến cuối (chưa rõ danh tính); **(3)** chuỗi mã đọc **`KLT-13B`**. | Nối **motif tín hiệu ba nhịp** về lịch sử 2013 (không do Khoa/Dũng tạo); cung cấp đầu mối giải lọc `KLT-13B`. | **Không** chứng minh giọng nói là Phúc; không chứng minh Khoa/Dũng tạo tiếng vọng thật. | Cuộn băng là lời nhắn trực tiếp xác nhận Phúc còn sống ở Kho Lưu Trữ. | `ev3_tx_log_2013`, `ev3_archive_code_slip` | Payoff Tập 3 (tín hiệu ba nhịp) & Câu đố 3 |
| 16 | `ev3_archive_code_slip` | Phiếu mã cuối tín hiệu | Dưới bàn thu — Buồng Thu Tĩnh `00:13` | Mảnh phiếu lưu cũ góc có **dấu 13 nét**, mặt trong ghi dòng chữ đánh máy: **`KLT-13B • Kho Lưu Trữ Thị Trấn`**. | Khớp độc lập với chuỗi mã cuối băng `Reel #13`, khóa **1 hook duy nhất** sang Tập 4. | Chưa giải nghĩa **dấu 13 nét** (payoff Tập 4) và không nói ngăn `KLT-13B` chứa gì về Phúc. | Mã `KLT-13B` chứng minh hồ sơ bên trong khẳng định Phúc đã chết/sống. | `ev3_reel13_tape`, `ev3_son_removal_memo` | Hook duy nhất sang Tập 4 — Kho Lưu Trữ |

---

## 6. Cung nhân vật `[Đề xuất]`

- **Điều tra viên (Người chơi):** Không khóa giới tính hay tiểu sử. Tất cả nhân vật gọi **`bạn / điều tra viên / bên lưu trữ`**. Ghi chú sổ tay trung tính theo 4 mức xác nhận.
- **Dũng (31 tuổi — Kỹ thuật viên bảo trì kiêm người làm podcast địa phương):**
  - *Mục tiêu & điều che giấu:* Giữ lại kho băng analog 2005–2015 sắp bị thanh lý; giấu việc mình tự lắp bộ phát pin `23:50` và loa kiểm âm hành lang.
  - *Lời khai ban đầu:* Nói chương trình *"Đài Ma 91.3"* tự phát lên sóng dù phòng máy đã tắt điện từ 2022.
  - *Chứng cứ bẻ gãy:* `ev3_corridor_speaker` + `ev3_mini_transmitter` + `ev3_access_log_2026` + kết quả **Câu đố 1**.
  - *Hậu quả & sửa lời khai:* Thú nhận phát sóng trái phép lúc `23:50` và chịu trách nhiệm trong biên bản (không được tẩy trắng bằng tình yêu kho băng). Mở ngăn bàn giao `ev3_dung_draft`; xác nhận khi tháo pin vẫn còn xung `00:13` mà anh không giải thích được.
- **Bà Lan (49 tuổi — Cựu phát thanh viên Kênh Đêm):**
  - *Mục tiêu & điều che giấu:* Sợ bị quy trách nhiệm sự cố sóng và sợ bị cho là bịa chuyện nên che giấu việc ở lại sau `00:13` và phiếu báo lỗi `00:19`.
  - *Lời khai ban đầu:* Tách 2 nhánh — khi chưa có `ev3_broadcast_log_2013` khẳng định rời đài lúc `00:13`; khi đã có thì thừa nhận ở lại nhưng né tránh chuyện đã nghe gì.
  - *Chứng cứ bẻ gãy:* `ev3_broadcast_log_2013` + `ev3_studio_fault_slip`.
  - *Hậu quả & sửa lời khai:* Nói rõ từng phần với giới hạn trí nhớ trung thực: lúc `00:19` nghe nhịp ba tiếng vang rộng không rõ hướng và giọng nói nhiễu qua tai nghe không nguồn; **không nhìn thấy ai**, **không nhận ra giọng ai** và **không thể xác nhận là Phúc**.
- **Ông Sơn (60 tuổi — Cựu Trưởng kỹ thuật phát sóng):**
  - *Mục tiêu & điều che giấu:* Sợ bị thanh tra tần số xử phạt vì sóng mang ngược đêm 15/11/2013 nên gạch sổ kiểm kê ghi khống *"đã hủy"* và cất giấu hồ sơ `Reel #13`.
  - *Lời khai ban đầu:* Tách 2 nhánh — khi chưa có `ev3_tape_inventory_2013` (`son_first_no_inventory`) chỉ nói ngắn gọn các băng hỏng cũ đã hủy theo quy trình, không nhắc dòng `#13` hay dấu 13 nét; khi đã có (`son_first`) mới phủ nhận `Reel #13` còn tồn tại và né tránh dấu 13 nét cạnh lề sổ.
  - *Chứng cứ bẻ gãy:* `ev3_tape_inventory_2013` + `ev3_son_removal_memo` + `ev3_reel13_casing`.
  - *Hậu quả & sửa lời khai:* Nhận lỗi sửa sổ và giấu hồ sơ vào biên bản. Khẳng định không biết người nói trên băng là ai, không biết ai đánh dấu 13 nét cạnh lề sổ (giữ payoff Tập 4), chỉ nhớ đã gửi danh mục đối chiếu về Kho Lưu Trữ thị trấn.
- **Khoa (gián tiếp):** Không xuất hiện trực tiếp; chỉ có ghi chú kèm trong `ev3_handoff_packet` với nhãn nhắc nhở *không mặc định đáng tin, phải kiểm chứng độc lập*.
- **Phúc (vắng mặt):** Chỉ được nhắc gián tiếp qua bản sao phổ sóng `ev_phuc_tape` và câu hỏi mở. Không dùng giọng nhiễu hay bóng mờ sau kính để ngầm xác nhận số phận.

---

## 7. Đặc tả 5 câu đố, Buồng Thu Tĩnh `00:13` & Điều kiện kết thúc `[Đề xuất]`

| Câu đố | Thao tác | Dữ kiện & Đáp án chuẩn | 3 mức gợi ý | Phản hồi khi sai / Không softlock |
| :--- | :--- | :--- | :--- | :--- |
| **1. Phân tích âm gõ & nguồn sóng** (`ep3_audio_forensics`) | Xem dạng sóng trực quan + chỉ báo hướng loa (L/R/Toàn hướng) + phụ đề (không buộc nghe âm thanh). Chọn 3 mục kiểm chứng: âm gõ hành lang, nguồn phát `23:50`, tiếng vọng `00:13`. | `knock: directional_dry_left`, `tx_2350: wav_44k_battery`, `echo_0013: nondirectional_wide_2013`. | Có trong `EP3_HINTS.audio_forensics` | Chỉ rõ mục sai (đặc biệt khi đánh đồng âm gõ khô trái với tiếng vọng không định hướng); thử lại vô hạn. |
| **2. Cô lập mạch mở tủ máy phát** (`ep3_filter_cabinet`) | Bấm chọn thứ tự 4 công tắc trên sơ đồ SVG bảng lọc Phòng Máy Phát để mở tủ niêm phong 2013. | `isolate_grid` → `bypass_2350` → `lock_913_notch` → `unlock_reel_vault`. | Có trong `EP3_HINTS.filter_cabinet` | Đèn đỏ nháy nhẹ, nêu lý do bước sai; thử lại vô hạn. |
| **3. Giải lọc cuộn băng `Reel #13`** (`ep3_tape_decode`) | (a) Chọn tốc độ & bộ lọc (`7.5 IPS` + `Lọc 60 Hz`). (b) Xếp 3 đoạn băng theo trình tự logic kèm bản chép phụ đề luôn hiển thị. | `7.5 IPS` + `Lọc 60 Hz`; thứ tự `Đoạn 1 (nhịp ba tiếng vang rộng) → Đoạn 2 (thoại nhiễu chưa rõ người nói) → Đoạn 3 (mã cuối tín hiệu KLT-13B)`. | Có trong `EP3_HINTS.tape_decode` | Báo nhiễu cao hoặc sai thứ tự đoạn; **không** làm hỏng/mất băng khi sai, thử lại vô hạn. |
| **4. Dòng thời gian tại Đài Khuya** (`ep3_timeline`) | Chọn thẻ sự kiện gắn vào 6 mốc (`23:58`, `00:13`, `00:19`, `00:26–00:32`, `Sáng 15/11/2013`, `12–15/11/2026 23:50`) kèm chip vật chứng. | `23:58 → show_end`, `00:13 → carrier_reverse_0013`, `00:19 → lan_hears_echo`, `00:26–00:32 → power_back_log_0032`, `Sáng 15/11/2013 → son_hides_reel13`, `12–15/11/2026 23:50 → dung_fake_tx`. (**Chặn thẻ bẫy `phuc_broadcast_live`**: *"Phúc tới đài phát sóng trực tiếp bằng giọng thật"*.) | Có trong `EP3_HINTS.timeline` | Chỉ rõ mốc sai và lý do không được chọn thẻ bẫy khẳng định Phúc có mặt tại đài. |
| **5. Bảng suy luận cuối** (`ep3_deduction`) | Phần A: 4 nhóm chứng cứ (Dũng, Lan, Sơn, Hiện tượng `00:13` & Móc nối). Phần B: 5 câu kết luận cuối (`q1`–`q5` bên dưới). | **Khóa thật 5 điều kiện:** hoàn thành Timeline + đúng 4 nhóm + đối chất Dũng + đối chất Sơn + giải lọc `Reel #13` (`KLT-13B`). | Có trong `EP3_HINTS.deduction` | Nêu rõ điều kiện còn thiếu kèm lối nhảy tới cảnh liên quan; không khóa tiến trình. |

- **5 câu kết luận cuối (`ep3_deduction` — Phần B, khớp 1:1 với `EP3_HINTS.deduction`):**
  - `q1`: Ai lắp bộ phát FM pin `23:50` và loa kiểm âm hành lang? → **Dũng**
  - `q2`: Có đủ chứng cứ kết luận giọng nói trên `Reel #13` là Phúc không? → **Không đủ chứng cứ — danh tính người nói vẫn chưa xác định**
  - `q3`: Ai gạch dòng `#13` thành *"đã hủy"* và cất giấu hồ sơ `Reel #13` năm 2013? → **Ông Sơn**
  - `q4`: Tín hiệu ba nhịp trên bản phát `00:13` chứng minh điều gì? → **Nhịp ba tiếng vang rộng không rõ hướng đã tồn tại từ năm 2013, tách biệt hẳn loa gõ giả có hướng của Dũng và Khoa**
  - `q5`: Cuối tín hiệu `Reel #13` dẫn điều tra sang địa điểm và mã hồ sơ nào? → **Kho Lưu Trữ thị trấn — Mã ngăn `KLT-13B`**

- **Buồng Thu Tĩnh (`echo_booth` — 45 giây / 3 nhịp):** Tự lưu trước khi vào. Hết giờ chỉ đưa điều tra viên về `control_room`, luôn quay lại được qua cửa kính đèn `ON AIR` (không softlock).
  - **Nhịp 1 (45–31s):** `ep3_echo_booth_beat1.png` — cửa lối ra bên trái hé mở, ô kính giữa nhìn sang phòng điều khiển trống, đèn bàn thu sáng lạnh mờ.
  - **Nhịp 2 (30–16s):** `ep3_echo_booth_beat2.png` — một bóng dáng tối quay lưng thoáng hiện mờ phía ngoài kính cách âm, **không lộ mặt và tuyệt đối không xác nhận là Phúc**.
  - **Nhịp 3 (15–0s):** `ep3_echo_booth_beat3.png` — cửa lối ra bên trái biến mất thành vách mút tiêu âm liền mạch kèm viền sương xanh mờ; nhịp ba tiếng vang rộng vọng không rõ hướng.

---

## 8. Kết thúc, Tiến triển Motif & Handoff sang Tập 4

- **Vụ án địa phương đã khép (Closure):**
  - **2026:** Dũng phát sóng giả `23:50` và dựng âm gõ khô hướng trái.
  - **2013 (nhân chứng):** Bà Lan ở lại tới `00:32`, ghi nhận mốc `00:19` với giới hạn rõ ràng.
  - **2013 (lưu trữ):** Ông Sơn gạch khống *"đã hủy"* và cất giấu `Reel #13`.
  - **Âm học:** Âm gõ giả có hướng đã tách sạch khỏi tiếng vọng `00:13` không rõ hướng.
- **Tiến triển 4 motif xuyên tập:**

| Motif | Tập 1–2 | Tiến triển tại Tập 3 |
| :--- | :--- | :--- |
| **Vé ghế 13** | T1: Phúc dự định đi. T2: vé chưa qua kìm `BL-02`, sổ ga xóa dòng `#13`. | Giữ nguyên trạng thái chưa biết — không lặp vô nghĩa, không suy diễn sang giọng nói. |
| **Dấu 13 nét** | T1: chi tiết góc vé. T2: xuất hiện trên lề sổ & phiếu dòng `#13` bị gỡ. | Tiếp tục xuất hiện cạnh mục bị gạch/giấu tại đài (`ev3_tape_inventory_2013`, `ev3_reel13_casing`, `ev3_archive_code_slip`) — **vẫn chưa payoff/giải nghĩa** (để dành Tập 4). |
| **Tín hiệu ba nhịp** | T1: loa gõ khô của Khoa có hướng vs tiếng vọng rộng không hướng. | **Payoff Tập 3:** Nhịp ba tiếng vang rộng có mặt ngay trong bản phát lưu kiểm năm 2013 (`ev3_reel13_tape`), nối tín hiệu với lịch sử mà không chứng minh Khoa hay Dũng tạo tiếng vọng thật. |
| **`00:13` và 13 phút** | T1: đồng hồ/phòng 13. T2: đồng hồ ga/cảm biến ray 2. | Bổ sung chiều phát thanh: sóng mang ngược `FM 91.3` trong đúng khoảng `00:13–00:26` và Buồng Thu Tĩnh khi mất điện lưới. |

- **Điều vẫn chưa biết (Cấm suy diễn):**
  - Giọng nói trong `Reel #13` có phải Phúc hay không.
  - Phúc có tới Bạch Liễu hay Đài Khuya không; còn sống hay đã chết.
  - Dòng `#13` bị xóa ở Ga Bạch Liễu là ai.
  - Ý nghĩa cuối cùng của **dấu 13 nét** (để dành Tập 4).
- **Hook duy nhất sang Tập 4 (Kho Lưu Trữ):** Cuối tín hiệu cuộn băng `Reel #13` và phiếu `ev3_archive_code_slip` chỉ đúng một tọa độ: **mã ngăn hồ sơ `KLT-13B` tại Kho Lưu Trữ thị trấn**.

---

## 9. Danh mục tài nguyên & Quy tắc hình ảnh / âm thanh `[Đề xuất — chưa triển khai]`

- **9 ảnh nền PNG 16:9 (`assets/scenes/ep3/`):** **Tuyệt đối không đặt chữ, số hay nút UI lên ảnh nền** (đèn `ON AIR`, đồng hồ số `00:13`, nhãn `KLT-13B` đều render bằng UI/SVG chồng lên sau nếu cần).
  1. `ep3_lobby.png` — Hành lang & Quầy tiếp sóng Đài Khuya (gốc)
  2. `ep3_tape_archive.png` — Kho Băng Từ & Phòng Đợi Phát Thanh
  3. `ep3_control_room.png` — Phòng Điều Khiển Kênh Đêm (gốc)
  4. `ep3_control_room_onair.png` — Phòng Điều Khiển khi đèn phòng thu sáng lạnh mở lối `echo_booth` (biến thể từ gốc)
  5. `ep3_transmitter.png` — Phòng Máy Phát Đã Cắt Điện (gốc)
  6. `ep3_transmitter_unlocked.png` — Phòng Máy Phát sau khi mở tủ niêm phong (biến thể từ gốc)
  7. `ep3_echo_booth_beat1.png` — Buồng Thu Tĩnh Nhịp 1 (gốc)
  8. `ep3_echo_booth_beat2.png` — Buồng Thu Tĩnh Nhịp 2: bóng quay lưng mờ ngoài kính (biến thể từ gốc)
  9. `ep3_echo_booth_beat3.png` — Buồng Thu Tĩnh Nhịp 3: cửa biến mất thành vách tiêu âm liền mạch (biến thể từ gốc)
- **9 SVG dự phòng offline (`assets/scenes/ep3_legacy_svg/`):** Tự fallback nếu PNG lỗi.
- **16 SVG vật chứng & chân dung (`js/ep3/art.js`):** Nội tuyến 100% offline; tái dùng `renderTally13Svg` và chân dung `investigator`, `echo` từ Tập 1–2; tạo mới chân dung `dung`, `lan`, `son`.
- **Âm thanh Web Audio (`js/audio.js` — đề xuất bổ sung):**
  - `playDirectionalKnock`: ba tiếng gõ khô, đều, pan cứng kênh trái (loa hành lang 2026).
  - `playEchoThreeBeat`: ba tiếng vang rộng, stereo khuếch tán không định hướng (tiếng vọng `00:13`).
  - `playTapeReel` & `playFmSweep`: tiếng cuộn băng từ analog và dò nhiễu FM.
  - Mọi manh mối âm thanh đều đi kèm **phụ đề + dạng sóng trực quan + chỉ báo hướng** mặc định bật (không buộc nghe để giải đố).
- **Lưu tiến trình cục bộ:** Đề xuất khóa riêng **`hoso13_ep3_save_v1`** (không đụng `hoso13_ep1_save_v1` hay `hoso13_ep2_save_v1`; dùng chung cấu hình âm thanh/phụ đề).

---

## 10. Bảng Kiểm tra Canon, Continuity & Điểm Cần Chốt

### 10.1. Đối chiếu PDF master & Yêu cầu hiện tại

| Hạng mục | Trạng thái | Nguồn đối chiếu | Phân tích, hậu quả & đề xuất xử lý |
| :--- | :--- | :--- | :--- |
| **Mâu thuẫn #1 — Danh tính giọng nói trong bản phát** | **Mâu thuẫn → Đã chốt hướng bảo thủ** | • **PDF master §2 (tr. 3):** *"Kết luận tại chỗ: Bản phát không phải bản ghi hiện tại; **giọng nói khớp với đoạn băng Phúc để lại**."*<br>• **Yêu cầu hiện tại:** *"**không xác nhận** giọng nói là Phúc"* | **Hậu quả nếu theo PDF nguyên văn:** Làm suy yếu nguyên tắc *"không xác nhận Phúc còn sống hay đã chết trước finale"* và dễ khiến người chơi mặc định Phúc có mặt/phát thanh tại Đài Khuya.<br>**Đã chốt cho Tập 3 (phiên bản bảo thủ):** Tách chặt danh tính — xếp danh tính người nói vào **`Chưa biết`**; chỉ ghi ở mức **`Giả thuyết`** rằng đoạn thoại nhiễu trên `Reel #13` có nhịp ngắt/từ khóa rời gợi liên hệ bề mặt với bản sao phổ sóng `ev_phuc_tape`; chặn cứng bẫy quy chụp Phúc. Cần đồng bộ lại câu chữ PDF §2 nếu cập nhật bản master sau này. |
| Đầu mối duy nhất từ Tập 2 | **Khớp** | Tập 2 `ev2_radio_slip`, PDF §2 | Dùng đúng `FM 91.3 • Kênh Đêm` làm cầu nối duy nhất. |
| Số phận Phúc & dòng `#13` ở ga | **Khớp** | PDF §1, Tập 1–2, yêu cầu lượt này | Không xác nhận Phúc lên tàu, sống/chết hay dòng `#13` là Phúc. |
| Motif dấu 13 nét | **Khớp** | PDF §4, yêu cầu lượt này | Tiếp tục xuất hiện cạnh mục bị gỡ; **giữ nguyên payoff cho Tập 4**, chưa giải nghĩa trong game ở Tập 3. |
| Motif tín hiệu ba nhịp | **Khớp** | PDF §4 | Nhịp ba tiếng vang rộng xuất hiện trong bản phát lưu kiểm 2013 (`ev3_reel13_tape`); tách sạch khỏi âm gõ giả có hướng. |
| Điều tra viên trung tính giới tính | **Khớp** | PDF §3, Tập 1–2 | Không khóa giới tính/tiểu sử; chỉ dùng `bạn / điều tra viên / bên lưu trữ`. |
| Vai trò Khoa | **Khớp** | PDF §3, Tập 2 | Chỉ xuất hiện gián tiếp qua ghi chú bàn giao, nhắc nhở không mặc định đáng tin. |
| Chi tiết nhân vật (`Dũng`, `Lan`, `Sơn`), bối cảnh `16/11/2026`, mã ngăn **`KLT-13B`** | **Thiếu trong PDF → `[Đề xuất]` đã chốt** | PDF §2 chỉ nêu tiền đề 3 dòng cho Tập 3 | Đã chốt cấu trúc 3 nhân vật địa phương (Khoa chỉ nhắc gián tiếp), mốc đêm `16/11/2026`, và mã ngăn **`KLT-13B`** làm hook duy nhất sang Tập 4; vẫn gắn nhãn `[Đề xuất]` vì chưa có trong PDF master. |
| Nguồn đối chiếu băng `ev_phuc_tape` từ Tập 1 | **Thiếu trong PDF → `[Đề xuất]`** | Quy tắc continuity PDF §4 (không đặt 1 vật ở 2 nơi) | Dùng **bản sao phổ sóng** đính kèm trong `ev3_handoff_packet`; bản gốc vẫn nằm ở Phòng 13 (Tập 1). |
| Mã nguồn & tài nguyên Tập 3 | **Chưa triển khai** | Trạng thái repo hiện tại | Chưa tạo `js/ep3/`, `assets/scenes/ep3/`, `test/ep3.test.mjs`; chỉ dựng hồ sơ GDD & Script trên nhánh `story/ep3-dai-khuya`. |

### 10.2. Bảng liên tục Tập 2 → Tập 3 → Tập 4

| Trục | Câu hỏi được trả lời tại Tập 3 | Câu hỏi còn mở chuyển đi | Chứng cứ mới đổi cách hiểu |
| :--- | :--- | :--- | :--- |
| **Tập 2 → Tập 3** | Vì sao phòng máy `FM 91.3` tắt điện vẫn phát sóng (lớp 2026: Dũng; lớp 2013: sóng mang ngược `00:13` + băng `Reel #13` bị Sơn giấu). | Giọng nói trên `Reel #13` là ai; nguồn gốc sóng mang ngược `00:13`. | `ev3_tx_log_2013` và `ev3_reel13_tape` cho thấy **tín hiệu ba nhịp không rõ hướng** đã có từ 2013, không do loa giả hiện tại tạo ra. |
| **Tập 3 → Tập 4 (Kho Lưu Trữ)** | Đã khép toàn bộ vụ việc tại Đài Khuya (Dũng, Lan, Sơn). | **Hook duy nhất:** Ngăn **`KLT-13B`** tại Kho Lưu Trữ thị trấn chứa gì, và hồ sơ 13 phút bị thay đổi thế nào giữa các lần kiểm tra? (Kèm dấu 13 nét chờ payoff Tập 4.) | `ev3_son_removal_memo`, `ev3_reel13_tape` và `ev3_archive_code_slip` nối trực tiếp danh mục bị gạch ở đài về ngăn `KLT-13B`. |

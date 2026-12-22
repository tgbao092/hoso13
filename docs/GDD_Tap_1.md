# GDD — Hồ Sơ 13 • Tập 1: Nhà Hát Màn Đen

> **Trạng thái nguồn:** Workspace ban đầu chỉ có PDF master ([Ke_hoach_thuc_hien_series_Ho_So_13_Master.pdf](../Ke_hoach_thuc_hien_series_Ho_So_13_Master.pdf)) và mã nguồn game; chưa có file GDD/script rời. Tài liệu này được dựng đồng bộ từ PDF master (nguồn canon) và mã nguồn thực tế của Tập 1. Chỉ phạm vi **Tập 1**; không dựng Tập 2–6.

---

## 1. Premise một trang

- **Thể loại:** Phiêu lưu điều tra kinh dị 2D trỏ và bấm, 100% offline, không máu me.
- **Bối cảnh:** Thị trấn Vọng Lâm, ngày 14/11/2026 — đúng 13 năm sau đêm mất điện 13 phút (đêm 14 rạng sáng 15/11/2013: 00:13–00:26). Nhà Hát Màn Đen sắp cải tạo vào tuần tới.
- **Hiện tượng mở đầu:** Đồng hồ sảnh dừng ở 00:13 nhưng vẫn kêu; đèn sân khấu tự bật 2 giây kèm tiếng vọng không rõ nguồn phát lại câu thoại từ buổi diễn cuối.
- **Sự thật đã khóa (canon):**
  - Khoa (người trông coi) dàn dựng ba tiếng gõ khô, đều qua loa sau rèm và dãy đèn đầu tiên để kéo bên lưu trữ tới trước đợt cải tạo. Thiết bị của Khoa **không** giải thích được tiếng vọng 00:13.
  - Bà Hòa (giám đốc cũ) nghe giọng nói qua đường liên lạc khi nguồn đã tắt năm 2013 nên ra lệnh xây kín Phòng 13, sửa sơ đồ và ghi hồ sơ là Phúc rời thị trấn.
  - Bà Vân (diễn viên buổi diễn cuối) từng giấu chuyện vì sợ bị quy lỗi; đối chiếu lịch tập 00:10 và ảnh đội diễn giúp bà sửa lời khai (nghe Phúc gọi ~00:17, thấy Phúc qua cánh cửa lạ ~00:20; không biết tên phòng hay chuyện sau 00:26).
  - Tiếng vọng 00:13 là hiện tượng siêu nhiên tồn tại thật, không do Khoa hay nguồn điện nhà hát tạo ra.
  - Băng ghi âm và vé tàu (ghế 13, chuyến cuối Vọng Lâm → Ga Bạch Liễu, tên bị cào, dấu 13 nét gạch khắc thủ công) cho thấy Phúc **dự định** rời thị trấn, **chưa chứng minh** anh đã lên tàu.
- **Lời giải địa phương & móc nối mùa:** Khép trọn trò dàn dựng của Khoa, việc che giấu hồ sơ của Hòa và mốc thời gian cơ bản của đêm 14 rạng sáng 15/11/2013. Chỉ chuyển **một** câu hỏi lớn sang Tập 2: *Điều gì thực sự xảy ra tại Ga Bạch Liễu với vé ghế 13 của Phúc?*

---

## 2. Canon Timeline (đêm 14 rạng sáng 15/11/2013 & 2026)

| Mốc thời gian | Sự kiện | Nguồn / Bằng chứng | Mức độ xác nhận |
| :--- | :--- | :--- | :--- |
| **2009** | Bản vẽ gốc ghi nhận 13 phòng hóa trang, hành lang dài 16 m. | `ev_old_plan` | **Đã xác nhận** |
| **14/11/2013, 23:58** | Buổi diễn cuối kết thúc sớm / hạ màn. | `ev_program` | **Đã xác nhận** |
| **15/11/2013, 00:10** | Vân ký nháy lịch tập sau nửa đêm. | `ev_rehearsal_schedule` | **Đã xác nhận** |
| **15/11/2013, 00:13** | Toàn khu vực mất điện đúng 13 phút; đồng hồ sảnh dừng ở 00:13. | `ev_clock`, `ev_light_log` | **Đã xác nhận** |
| **15/11/2013, 00:17** | Tín hiệu cue 13 từ bàn số 2 không nguồn; Vân nghe Phúc gọi vọng lại. | `ev_light_log`, lời khai Vân | **Đã xác nhận** (tín hiệu) / **Lời khai** (giọng gọi) |
| **15/11/2013, 00:20** | Vân thấy Phúc bước qua cánh cửa lạ sau khu hóa trang rồi đóng lại. | Lời khai sửa đổi của Vân + `ev_cast_photo`, `ev_old_plan` | **Lời khai** (giới hạn: bà không biết tên phòng) |
| **15/11/2013, 00:26** | Nguồn điện trở lại; cả cửa lẫn Phúc không còn ở đó. | `ev_light_log`, lời khai Vân | **Đã xác nhận** (có điện) / **Lời khai** |
| **Sau 00:26** | Số phận Phúc và việc anh có lên chuyến cuối đi Ga Bạch Liễu hay không. | `ev_train_ticket`, `ev_phuc_tape` | **Chưa biết** (tuyệt đối không suy diễn đã lên tàu) |
| **Sau đêm đó** | Bà Hòa ký lệnh xây kín cửa phụ, xóa Phòng 13 khỏi sơ đồ mới (12,8 m). | `ev_hoa_letter`, `ev_seal_record`, `ev_current_plan` | **Đã xác nhận** |
| **14/11/2026** | Khoa gửi hồ sơ gọi điều tra viên tới trước đợt cải tạo tuần tới. | `DIALOGUES.khoa_intro`, thông báo sảnh | **Đã xác nhận** |

> **Phân loại ghi chú trong Sổ tay (đã triển khai):** `confirmed` (*Đã xác nhận*), `testimony` (*Lời khai*), `hypothesis` (*Giả thuyết*), `unknown` (*Chưa biết*).

---

## 3. Bản đồ cảnh (8 khu vực, 5 chương)

| Khu vực (`sceneId`) | Chương chính | Điều kiện mở | Đường đi nhanh | Vật chứng / Nhân vật |
| :--- | :--- | :--- | :--- | :--- |
| **Ngoài phố** (`exterior`) | 1, 5 | Mở sẵn | `foyer` | Bảng hiệu; chỉ dẫn Ga Bạch Liễu (sau khi có vé tàu) |
| **Sảnh** (`foyer`) | 1, 3 | Mở sẵn | `exterior`, `auditorium`, `office`, `backstage` | Khoa, `ev_clock`, `ev_current_plan`, thông báo cải tạo |
| **Khán phòng** (`auditorium`) | 1, 3 | Mở sẵn | `foyer`, `backstage` | Tiếng vọng sân khấu, `ev_speaker_wire`, `ev_program` |
| **Hậu trường** (`backstage`) | 2, 3 | Đã nói chuyện Khoa + nghe tiếng vọng đầu → mở cánh gà | `auditorium`, `dressing`, `booth`, `foyer` | `ev_prop_dust`, `ev_key_log`, loa tường, kho (`ev_khoa_note` sau đối chất Khoa) |
| **Phòng hóa trang** (`dressing`) | 2, 4 | Theo `unlocked_backstage` | `backstage`, `office` (`room13` qua gương) | `ev_cast_photo`, `ev_rehearsal_schedule`, gương nứt, tường đối chiếu bản vẽ |
| **Phòng điều khiển** (`booth`) | 2, 3 | Theo `unlocked_backstage` | `backstage`, `auditorium` | Bàn đèn cue (Câu đố 2), `ev_light_log`, `ev_timer`, `ev_power_check` |
| **Văn phòng giám đốc** (`office`) | 2, 5 | Theo `unlocked_backstage` | `foyer`, `dressing` | Bà Hòa, điện thoại gọi bà Vân (bà Vân xuất hiện khi có lịch tập), `ev_old_plan`, `ev_hoa_letter`, `ev_seal_record` |
| **Phòng 13** (`room13`) | 4 | Đủ 5 bước: Câu đố 2 + đối chất Khoa + lời khai sửa của Vân + `ev_old_plan` + Câu đố 1 | `dressing` (luôn vào lại được, không softlock) | Micro không cắm điện, `ev_phuc_tape`, `ev_train_ticket`, `ev_chalk_marks` |

---

## 4. Clue Graph — 18 vật chứng

| # | Mã (`id`) | Tên | Vị trí | Điều chứng minh | Giới hạn chứng minh | Giả thuyết sai dễ mắc | Chứng cứ độc lập đi kèm | Payoff |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `ev_clock` | Đồng hồ 00:13 | Sảnh | Mốc 00:13 trùng thời điểm mất điện 2013 | Không tự giải thích cơ chế dừng kim | Có người mới chỉnh kim gần đây | `ev_light_log` | Khóa mốc `00:13` trên timeline |
| 2 | `ev_current_plan` | Sơ đồ hiện tại | Quầy vé — Sảnh | Hành lang còn 12,8 m / 12 phòng | Không cho biết ai sửa | Phòng 13 chưa từng tồn tại | `ev_old_plan` | Đầu vào Câu đố 1 (Bản vẽ) |
| 3 | `ev_old_plan` | Bản vẽ cũ (2009) | Văn phòng | Có 13 phòng, hành lang 16 m (lệch 3,2 m) | Không chứng minh Phúc còn ở trong | Chỉ là bản nháp chưa xây | `ev_current_plan`, `ev_cast_photo` | Mở Câu đố 1 & đối chất Hòa |
| 4 | `ev_program` | Chương trình diễn | Hàng ghế 4 | Hạ màn 23:58; lời nhắc 4 tín hiệu cue | Không ghi chuyện sau 23:58 | Đêm diễn bị hủy vì sự cố loa Khoa | `ev_light_log` | Đáp án Câu đố 2 & mốc `23:58` |
| 5 | `ev_light_log` | Nhật ký ánh sáng | Ngăn bàn cue | 00:13 mất nguồn; 00:17 cue 13 bàn số 2; 00:26 có điện | Không ghi tên người gửi cue 13 | Khoa bật cue 13 năm 2013 | `ev_power_check` | Khóa mốc `00:13`, `00:17`, `00:26` |
| 6 | `ev_timer` | Bộ hẹn giờ | Sau bàn điều khiển | Đợt bật đèn gần đây có dùng hẹn giờ | Không giải thích tiếng vọng 00:13 | Mọi hiện tượng đều do hẹn giờ | `ev_speaker_wire`, `ev_key_log` | Mở đối chất Khoa |
| 7 | `ev_speaker_wire` | Dây loa giấu sau rèm | Rèm trái & hộp đạo cụ | Ba tiếng gõ khô, đều, cố định hướng là dàn dựng hiện tại | Không giải thích tiếng vọng lan rộng không xác định được hướng | Tiếng vọng thật phát từ loa này | `ev_timer`, `ev_prop_dust` | Motif ba tiếng gõ & đối chất Khoa |
| 8 | `ev_key_log` | Sổ giao chìa khóa | Tủ hậu trường | Trùng ngày Khoa mượn chìa và xảy ra trò dàn dựng | Không xác nhận Khoa làm việc đêm 2013 | Khoa dựng Phòng 13 | `ev_timer`, `ev_speaker_wire` | Mở đối chất Khoa |
| 9 | `ev_cast_photo` | Ảnh đội diễn | Phòng hóa trang | Phúc cạnh gương nứt; Vân còn ở cánh gà sau hạ màn | Không thấy khoảnh khắc Phúc vào phòng | Ảnh ghép hoặc chụp hôm khác | `ev_rehearsal_schedule`, `ev_old_plan` | Thuyết phục Vân sửa lời khai |
| 10 | `ev_rehearsal_schedule` | Lịch tập có chữ Vân | Phòng hóa trang | Chữ ký Vân lúc 00:10 (mâu thuẫn lời khai đầu) | Không chứng minh Vân thấy bên trong phòng | Vân rời trước nửa đêm | `ev_cast_photo` | Gọi Vân đến & mở đối chất Vân |
| 11 | `ev_hoa_letter` | Thư của Hòa | Tủ hồ sơ — Văn phòng | Hòa chủ ý chỉ đạo bịt cửa phụ và xóa ký hiệu Phòng 13 | Không chứng minh Hòa biết về vé tàu | Chỉ đóng vì lý do kỹ thuật | `ev_seal_record`, `ev_old_plan` | Mở đối chất Hòa |
| 12 | `ev_power_check` | Phiếu kiểm tra điện | Phòng điều khiển | Nguồn sân khấu đã ngắt nhưng đèn vẫn sáng lúc 00:13 | Không nêu nguyên nhân siêu nhiên cụ thể | Khoa giấu pin dự phòng ở bàn cue | `ev_light_log` | Loại trừ giả thuyết Khoa gây 00:13 |
| 13 | `ev_phuc_tape` | Bản ghi âm của Phúc | Phòng 13 | Phúc từng ở Phòng 13 và nhắc chuyến cuối Bạch Liễu | Không nói Phúc đã lên tàu | Khoa thu âm giả | `ev_train_ticket` | Giải băng `A→B→C`, handoff Tập 2 |
| 14 | `ev_train_ticket` | Vé tàu | Dưới bàn Phòng 13 | Vé ghế 13 đi Bạch Liễu, tên bị cào, dấu 13 nét thủ công | **Chưa chứng minh Phúc đã lên tàu**; dấu 13 nét chưa rõ nguồn | Chắc chắn Phúc đã lên tàu / dấu là bùa chú | `ev_phuc_tape` | Mốc `Sau 00:26`, handoff Tập 2 |
| 15 | `ev_prop_dust` | Dấu bụi trên tủ đạo cụ | Hậu trường | Vừa có thiết bị nhỏ đặt rồi lấy đi gần đây | Không ghi tên người đặt | Thiết bị đặt từ 2013 | `ev_speaker_wire`, `ev_key_log` | Củng cố trò dàn dựng hiện tại |
| 16 | `ev_khoa_note` | Ghi chú của Khoa | Kho hậu trường | Khoa thừa nhận lý do thật (cải tạo) và thao túng điều tra viên | Không miễn trách nhiệm; không đáng tin mặc định | Khoa hoàn toàn vô hại | `ev_timer`, `ev_speaker_wire` | Chiều sâu nhân vật Khoa |
| 17 | `ev_seal_record` | Biên bản niêm phong | Tủ hồ sơ — Văn phòng | Chữ ký trực tiếp Hòa, thiếu lý do an toàn công khai | Không liên quan tới vé tàu | Hòa không biết gì về Phòng 13 | `ev_hoa_letter` | Đối chất Hòa & hậu quả an toàn |
| 18 | `ev_chalk_marks` | Vệt phấn trong Phòng 13 | Phòng 13 | Vệt phấn chỉ hiện trong tiếng vọng, đứt quãng giữa hành lang | Không chỉ rõ Phúc còn sống hay chết | Dấu của thợ cải tạo | `ev_power_check` | Tách biệt hiện tượng thật khỏi Khoa |

---

## 5. Cung nhân vật

- **Điều tra viên:** Không khóa giới tính hay tiểu sử. Trong thoại, Khoa gọi *“bạn / điều tra viên”*; Hòa và Vân gọi *“điều tra viên / bên lưu trữ”*. Sổ tay dùng phân loại 4 mức trung tính.
- **Khoa (29 tuổi):** Động cơ thật (sợ cải tạo tuần tới chôn vùi dấu vết của Phúc) mâu thuẫn với cách hành xử (dàn dựng loa 3 nhịp + bộ hẹn giờ để thao túng bên lưu trữ). Sau đối chất, anh nhận trách nhiệm trong hồ sơ và hỗ trợ kiểm chứng nhưng **không mặc định là đáng tin**.
- **Hòa (68 tuổi):** Nỗi sợ về giọng nói qua đường liên lạc năm 2013 giải thích việc bà bịt Phòng 13, nhưng **không xóa trách nhiệm** sửa hồ sơ, để Phúc bị ghi "đã rời thị trấn" 13 năm và để mặc đội cải tạo chuẩn bị phá vào khu vực bị giấu.
- **Vân (38 tuổi):** Nhánh thoại đầu tách biệt khi chưa có / đã có lịch tập 00:10. Đối chiếu lịch tập và ảnh đội diễn giúp bà sửa lời khai, **nói rõ giới hạn trí nhớ** (nghe lúc ~00:17, thấy qua cửa lúc ~00:20; không biết tên phòng, không thấy bên trong, không biết sau 00:26).
- **Phúc:** Vắng mặt; chỉ xuất hiện gián tiếp qua băng, vé tàu, ảnh, lời khai và bóng đen quay lưng mờ trong gương Nhịp 2. **Không xác nhận sống hay chết.**

---

## 6. Đặc tả câu đố & điều kiện kết thúc

| Câu đố | Thao tác | Đáp án chuẩn | 3 mức gợi ý | Không softlock |
| :--- | :--- | :--- | :--- | :--- |
| **1. Căn bản vẽ** | Kéo trực tiếp bằng chuột/chạm (Pointer Events) hoặc 2 thanh trượt tinh chỉnh; **không có nút tự khớp**. | `|dx| <= 8` và `|dy| <= 8` (lộ chênh lệch 3,2 m) | Có trong `HINTS.blueprint` | Thử lại vô hạn; lưu offset |
| **2. Chuỗi ánh sáng** | Chọn 4 thẻ cue trên bàn điều khiển. | `Trăng → Cửa → Tàu → Tắt đèn` | Có trong `HINTS.light_sequence` | Sai chỉ nháy nhẹ, thử lại vô hạn |
| **3. Phân biệt âm thanh** | So sánh sóng trực quan + phụ đề + audio (loa trái khô đều vs tiếng vọng rộng). | Thu đủ `ev_speaker_wire`, `ev_timer`, `ev_key_log` → đối chất Khoa | Có trong `HINTS.speaker_trace` | Có phụ đề/sóng trực quan, không buộc nghe |
| **4. Băng cassette** | Xếp 3 đoạn băng `A, B, C` (bản chép luôn hiển thị). | `A → B → C` | Có trong `HINTS.tape` | Sai không mất băng |
| **5. Dòng thời gian** | Chọn thẻ sự kiện bấm-chạm gắn vào 6 mốc; kèm chip vật chứng đã có/chưa có. | `23:58 → 00:13 → 00:17 → 00:20 → 00:26 → Chưa rõ` (chặn `boarded_train`) | Có trong `HINTS.timeline` | Chỉ rõ mốc sai / lý do không chọn "đã lên tàu" |
| **6. Bảng suy luận & Kết luận cuối** | Phần A: 4 nhóm thẻ chọn kèm chip vật chứng. Phần B: 5 câu kết luận. | Khóa thật: bắt buộc hoàn thành **Dòng thời gian + đúng 4 nhóm + đối chất bà Hòa** trước khi nộp. | Có trong `HINTS.deduction` | Chỉ rõ điều kiện còn thiếu hoặc chứng cứ mâu thuẫn |

- **Phòng 13 (45 giây / 3 nhịp):** Tự lưu trước khi vào. Hết giờ chỉ đưa về Phòng hóa trang, luôn quay lại được qua gương nứt.
  - Nhịp 1 (45–31s): `room13_beat1.png` — cửa lối ra còn mở, gương trống.
  - Nhịp 2 (30–16s): `room13_beat2.png` — bóng Phúc quay lưng thoáng hiện trong gương nứt dưới luồng sáng lạnh.
  - Nhịp 3 (15–0s): `room13_beat3.png` — gương trống, cửa lối ra bên trái biến mất thành tường liền mạch kèm viền sương xanh mờ.

---

## 7. Danh mục tài nguyên & trạng thái triển khai

| Hạng mục | Trạng thái | Ghi chú |
| :--- | :--- | :--- |
| 15 ảnh nền PNG (`assets/scenes/nano_banana_3/`) | **Đã triển khai** | Đã hoàn thiện cả `room13_beat2.png` và `room13_beat3.png` (1344×756, khớp pixel với `room13_beat1.png`). |
| 15 ảnh nền SVG dự phòng (`assets/scenes/legacy_svg/`) | **Đã triển khai** | Tự fallback nếu PNG lỗi. |
| Chân dung & 18 SVG vật chứng (`js/art.js`) | **Đã triển khai** | 100% nội tuyến, offline. |
| Âm thanh Web Audio (`js/audio.js`) | **Đã triển khai** | Không file ngoài mạng; tự tắt nền trước tiếng vọng 00:13. |
| Phụ đề, âm lượng, giảm chớp/rung, lưu cục bộ | **Đã triển khai** | Phụ đề mặc định bật; lưu qua `localStorage`. |
| Giọng lồng tiếng (VO) / nhạc nền thu âm thật | **Còn chờ tài nguyên** | Hiện dùng Web Audio tổng hợp + phụ đề đầy đủ. |
| Kiểm tra trình duyệt desktop & di động | **Đã kiểm tra** | Đã chơi thử thật từ `Hồ sơ mới` (0/18) đến màn Kết thúc trên `1280×720` và rà bố cục trên `390×844` (0 lỗi console, 0 request mạng ngoài). |

---

## 8. Bảng kiểm tra canon (đối chiếu PDF master)

| Hạng mục | Kết quả | Xử lý / Ghi chú |
| :--- | :--- | :--- |
| Nguồn GDD/Script rời trong workspace | **Lệch ban đầu → Đã dựng** | Workspace thiếu `docs/GDD_Tap_1.md` và `docs/Script_Tap_1.md`; đã tạo mới đồng bộ PDF master + mã nguồn. |
| Giới tính điều tra viên | **Lệch cũ → Đã sửa** | Code cũ gọi điều tra viên là "anh"; đã đổi sang xưng hô trung tính. |
| Điều kiện kết thúc trước đối chất Hòa | **Lệch cũ → Đã sửa** | Code cũ chỉ gợi ý "vẫn nên đối chất Hòa"; đã khóa thật bằng `validateFinalSubmission()`. |
| Nút tự khớp Bản vẽ (`#bp-snap`) | **Lệch cũ → Đã sửa** | Đã xóa nút tự khớp, thay bằng kéo trực tiếp Pointer Events + thanh trượt. |
| Room 13 Beat 2 & Beat 3 | **Lệch cũ → Đã sửa** | Đã tạo `room13_beat2.png` và `room13_beat3.png` khớp pixel Beat 1. |
| Spoiler Timeline trong Sổ tay | **Lệch cũ → Đã sửa** | Tab Dòng thời gian không còn lộ đáp án trước khi giải xong. |
| Continuity `van_first` nhắc lịch tập 00:10 | **Lệch cũ → Đã sửa** | Tách nhánh `van_first_no_schedule` khi chưa nhặt lịch tập. |
| Lời giải & 3 motif xuyên tập | **Khớp** | Đúng canon PDF master; không tự thêm quan hệ hay xác nhận số phận Phúc. |

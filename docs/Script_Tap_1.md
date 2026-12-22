# Kịch bản (Script) — Hồ Sơ 13 • Tập 1: Nhà Hát Màn Đen

> Đồng bộ 1:1 với `js/data.js`, `js/app.js` và canon [Ke_hoach_thuc_hien_series_Ho_So_13_Master.pdf](../Ke_hoach_thuc_hien_series_Ho_So_13_Master.pdf).
> Điều tra viên không khóa giới tính hay tiểu sử.

---

## Mở đầu (`INTRO_TEXT`)

- **Phụ đề âm:** `[rèm sân khấu kéo chậm • ba tiếng gõ vọng lại từ xa]`
- **Lời dẫn:** “Vọng Lâm, 14/11/2026. Nhà hát Màn Đen sắp được cải tạo. Hồ sơ của nó chưa từng được khép lại.”

---

## Chương 1 — Tiếng nói sau rèm

### `khoa_intro` — Gặp Khoa tại Sảnh (lần đầu)
- **Khoa:** “Bạn là điều tra viên được kho lưu trữ cử đến?”
- **Điều tra viên:** “Bạn là người gửi hồ sơ?”
- **Khoa:** “Ừ. Tôi không muốn người ta phá nhà hát cải tạo trước khi rõ chuyện gì xảy ra ở đây.”
- **Điều tra viên:** “Báo cáo nói có tiếng nói lúc nửa đêm.”
- **Khoa:** “Đèn bật. Có ba tiếng gõ. Rồi ai đó nói từ sau rèm. Tôi kiểm tra hệ thống nhưng không tìm được nguồn.”
- **Điều tra viên:** “Ai còn giữ chìa khóa?”
- **Khoa:** “Tôi. Bà Hòa có chìa khóa cũ. Còn Vân thì không muốn bước vào đây nữa.”
- **Khoa:** “Tuần tới thợ sẽ vào đập vách. Nếu còn dấu vết nào của Phúc, chỉ vài ngày nữa sẽ bị chôn vùi cùng bức tường. Tôi không muốn hồ sơ đó biến mất lần nữa.”
- **Điều tra viên:** “Nghe hợp lý. Nhưng tôi cần kiểm tra cả thiết bị lẫn lời khai — không chỉ nghe một phía.”
- **Khoa:** “Tôi biết cách bật đèn. Tôi không biết cách làm một căn phòng tự xuất hiện.”
- *Hệ quả:* Ghi chú `note_khoa_intro` (*Lời khai*), lời khai đầu của Khoa, nhận chìa khóa khu công cộng.
- **Khoa (nhắc sau thoại):** “Khán phòng đã mở. Trước khi bạn vào trong, chiếc đồng hồ ở sảnh vừa kêu một tiếng.”

### Phụ đề âm thanh Chương 1
- **Đồng hồ sảnh:** `[âm thanh đồng hồ]` “Đồng hồ kêu một tiếng khô khốc dù kim không hề nhúc nhích.”
- **Sân khấu (tiếng vọng đầu):** `[tiếng vọng không rõ nguồn]` “Ba tiếng gõ vang rộng, không xác định được hướng — ‘Cảnh cuối… bắt đầu.’”
  - *Ghi chú `note_first_echo` (`Chưa biết`):* Ba tiếng gõ lan rộng, không xác định được hướng, khác hẳn loa sảnh. Đèn sân khấu tự sáng hai giây dù không thấy người điều khiển — chưa rõ nguồn.
- **Rèm trái & dây loa:** `[loa sau rèm]` “Ba tiếng gõ khô, đều nhau phát cố định từ phía rèm trái.”
  - *Ghi chú `note_speaker_wire` (`Đã xác nhận`):* Dây loa mới sau rèm trái phát ba tiếng gõ khô, đều, cố định một hướng. Xác nhận có trò dàn dựng hiện tại — không giải thích được tiếng vọng 00:13.

---

## Chương 2 — Lời khai không khớp

### `hoa_first` — Gặp bà Hòa tại Văn phòng (lần đầu)
- **Điều tra viên:** “Bà là giám đốc nhà hát vào đêm 14 rạng sáng 15/11/2013?”
- **Hòa:** “Tôi quản lý cả tòa nhà. Đêm đó không có gì ngoài sự cố điện kéo dài 13 phút.”
- **Điều tra viên:** “Trong cùng đêm đó có một quản lý sân khấu mất tích.”
- **Hòa:** “Phúc rời thị trấn. Đó là điều hồ sơ ghi lại và mọi người đều biết.”
- **Điều tra viên:** “Ông ấy rời đi lúc nào, và căn cứ vào đâu?”
- **Hòa:** “Trước khi cúp điện. Điều tra viên nên dừng lại ở hồ sơ đã chốt.”

### `hoa_old_plan` — Hỏi bà Hòa về bản vẽ cũ 2009 (điều kiện: `found_old_plan`)
- **Điều tra viên:** “Bản vẽ lưu năm 2009 có 13 phòng hóa trang. Bản vẽ mới rút ngắn 3,2 m và xóa phòng 13.”
- **Hòa:** “Nhà hát sửa chữa nhiều lần. Một căn phòng bị bỏ đi trên giấy không chứng minh được chuyện gì đã xảy ra trong đêm đó.”

### `hoa_letter` — Hỏi bà Hòa về thư niêm phong (điều kiện: `found_hhoa_letter`)
- **Điều tra viên:** “Bà ký lệnh xây kín cửa phụ ngay sau khi Phúc biến mất, không ghi lý do vào hồ sơ công khai.”
- **Hòa:** “Tôi ký lệnh đóng một khu vực nguy hiểm.”
- **Điều tra viên:** “Nguy hiểm vì kết cấu, hay vì thứ bà đã nghe? Nếu thực sự không an toàn, vì sao tuần tới đội cải tạo lại được phép vào mà không có cảnh báo?”
- **Hòa:** “Có những cánh cửa không nên mở lại. Tôi không nói thêm khi bên lưu trữ chưa đưa đủ chứng cứ.”

### `van_first_no_schedule` — Gọi bà Vân khi CHƯA có `ev_rehearsal_schedule`
- **Vân:** “Tôi đã khai với bên lưu trữ rồi. Tôi rời nhà hát trước nửa đêm.”
- **Điều tra viên:** “Bà không nghe hoặc thấy gì khác thường trước khi rời đi sao?”
- **Vân:** “Tôi chỉ nghe loáng thoáng có tiếng gọi từ phía sân khấu, tôi nghĩ là do loa thử âm. Tôi không nhìn thấy ai cả.”
- **Điều tra viên:** “Tôi sẽ kiểm tra lại phòng hóa trang và đối chiếu giờ ra vào đêm đó.”

### `van_first` — Gọi bà Vân khi ĐÃ có `ev_rehearsal_schedule`
- **Vân:** “Tôi đã khai với bên lưu trữ rồi. Tôi rời nhà hát trước nửa đêm.”
- **Điều tra viên:** “Tờ lịch tập có chữ ký nháy của bà ngay cạnh mốc 00:10.”
- **Vân:** “Tôi… ở lại lấy áo khoác thôi. Điều đó không có nghĩa tôi thấy Phúc.”
- **Điều tra viên:** “Bà đã nghe gì trong lúc còn ở nhà hát?”
- **Vân:** “Một tiếng gọi. Tôi nghĩ là từ loa. Tôi không muốn nói sai.”
- *Hệ quả:* Bà Vân đồng ý đến văn phòng (`van_arrived = true`).

### `van_confront` — Đối chiếu lại với bà Vân (điều kiện: có cả `ev_rehearsal_schedule` và `ev_cast_photo`)
- **Điều tra viên:** “Lịch tập 00:10 có chữ ký bà và ảnh đội diễn cho thấy bà vẫn mặc áo diễn cạnh cánh gà sau khi hạ màn.”
- **Vân:** “Tôi đã định đi… nhưng tôi sợ nếu kể ra thứ không giải thích được, mọi người sẽ bảo tôi bịa chuyện hoặc đổ lỗi cho tôi.”
- **Điều tra viên:** “Bà hãy tách rõ từng việc: lúc nào bà nghe thấy, lúc nào bà tận mắt thấy, và phần nào bà không chắc?”
- **Vân:** “Khoảng 00:17, khi còn đứng ở cánh gà, tôi **nghe** Phúc gọi vọng lại từ sau khu hóa trang. Một lúc sau, chừng 00:20, tôi quay lại tìm thì **thấy** Phúc bước qua một cánh cửa lạ — chỗ mà hôm nay chỉ còn bức tường.”
- **Điều tra viên:** “Bà có nhìn thấy đó là Phòng 13 hay thấy bên trong có gì không?”
- **Vân:** “Tôi không biết nó tên gì hay số mấy. Tôi cũng không thấy bên trong. Tôi chỉ chắc chắn cánh cửa đóng lại ngay sau lưng anh ấy, rồi 00:26 điện sáng lên thì cả cửa lẫn Phúc đều không còn ở đó. Chuyện sau 00:26 tôi không biết.”
- *Hệ quả:* Cập nhật lời khai Vân (`isRevised = true`) & ghi chú `note_van_revised` (*Lời khai*).

---

## Chương 3 — Thiết bị của người sống

### `khoa_confront` — Đối chất Khoa (điều kiện: `ev_speaker_wire`, `ev_timer`, `ev_key_log`)
- **Điều tra viên:** “Dây loa mới sau rèm, bộ hẹn giờ sau bàn điều khiển và sổ mượn chìa khóa đều dẫn tới bạn.”
- **Khoa:** “Tôi dựng ba tiếng gõ. Tôi bật dãy đèn đầu tiên.”
- **Khoa:** “Tôi sợ tuần tới người ta phá tường, nên muốn ép bên lưu trữ cử người tới. Nếu chỉ nộp báo cáo suông, họ sẽ gạt đi như mọi lần.”
- **Điều tra viên:** “Mục tiêu đó không xóa được việc bạn tự dàn dựng và đánh lạc hướng điều tra viên. Tôi sẽ ghi rõ phần này vào hồ sơ.”
- **Khoa:** “Tôi nhận phần đó. Nhưng còn giọng nói lúc 00:13… tôi đã rút nguồn loa và ngắt điện bàn điều khiển. Đèn vẫn tự bật, còn tiếng vọng không có hướng cố định như cái loa của tôi.”
- **Điều tra viên:** “Mở kho hậu trường. Từ giờ, mọi thứ bạn chỉ ra tôi đều tự kiểm chứng độc lập.”
- **Khoa:** “Được. Hòa từng khiến cả thị trấn tin Phúc tự bỏ đi — nhưng đừng tin tôi suông, cứ đối chiếu bằng vật chứng.”
- *Hệ quả:* Cập nhật lời khai Khoa (`isRevised = true`), `note_khoa_confess` (*Lời khai*), mở khóa Kho hậu trường (`ev_khoa_note`).
- **Khoa (sau đối chất):** “Tôi đã rút nguồn loa và nhận phần dàn dựng trong hồ sơ. Thứ vang lên lúc 00:13 không phải do tôi tạo ra — bạn cứ kiểm tra phòng hóa trang theo bản vẽ cũ.”

---

## Chương 4 — Căn phòng bị xóa (Phòng 13 — 3 nhịp / 45 giây)

- **Vào cửa (`enterRoom13`):** `[tiếng vọng không rõ nguồn]` “Nhạc nền tắt lịm. Đồng hồ chuyển sang 00:13 — bạn có 45 giây trước khi tiếng vọng khép lại.”
- **Nhịp 1 (`room13_beat1.png`, 45–31s):** Cửa lối ra mở với sương lạnh, gương nứt trống.
- **Nhịp 2 (`room13_beat2.png`, 30–16s):** `[tiếng vọng không rõ nguồn]` “Bóng Phúc thoáng hiện trong gương nứt, không quay mặt lại.”
- **Nhịp 3 (`room13_beat3.png`, 15–0s):** `[tiếng vọng không rõ nguồn]` “Cánh cửa sau lưng biến mất — nghe tiếng bước chân ngoài hành lang.”
- **Micro không cắm điện:** `[tiếng vọng không rõ nguồn]` “Không có dây nguồn hay pin — tiếng nói vẫn đi qua đường liên lạc.” (`note_mic`, *Chưa biết*)
- **Vé tàu dưới bàn:** *Ghi chú `note_ticket` (`Chưa biết`):* Vé Vọng Lâm → Bạch Liễu (14/11/2013, chuyến cuối, ghế 13, tên bị cào, dấu 13 nét gạch khắc thủ công). Giả thuyết "Phúc đã lên tàu" chưa có bằng chứng.

---

## Chương 5 — Cảnh cuối

### Băng cassette của Phúc (`A → B → C`)
- **Đoạn A:** “Vân, mọi người ra hết chưa?”
- **Đoạn B:** “Có tiếng ở trong phòng cũ.”
- **Đoạn C:** “Bạch Liễu. Chuyến cuối. Có một ghế không có tên.”

### `hoa_confront` — Đối chất bà Hòa (điều kiện: `found_hhoa_letter`, `found_old_plan`, `interviewed_van_again`, `found_train_ticket`)
- **Điều tra viên:** “Thư chỉ đạo xây kín, biên bản niêm phong có chữ ký bà, bản vẽ gốc 16 m, lời khai sửa đổi của Vân và tấm vé ghế 13 trong Phòng 13 đều đã nằm trên bàn.”
- **Hòa:** “Đêm đó… tôi nghe tiếng nói đi qua đường liên lạc dù toàn bộ nguồn điện đã tắt.”
- **Điều tra viên:** “Bà biết Phúc đã bước vào căn phòng ấy.”
- **Hòa:** “Tôi biết cậu ấy biến mất sau cánh cửa đó. Tôi sợ nếu ai nghe thấy rồi mở lại, chuyện tương tự sẽ xảy ra. Tôi nghĩ bịt kín đi là an toàn.”
- **Điều tra viên:** “Nỗi sợ giải thích vì sao bà đóng cửa, nhưng không xóa trách nhiệm việc sửa hồ sơ. Suốt 13 năm, hồ sơ ghi Phúc đã rời thị trấn — và nhà hát sắp cải tạo mà không ai biết có khoảng trống phía sau tường.”
- **Hòa:** “Tôi đã chọn nói dối để che phần tôi không dám đối mặt. Tôi chấp nhận ghi nhận việc sửa hồ sơ vào báo cáo. Về tấm vé tàu đi Bạch Liễu… tôi thực sự không biết gì.”
- *Hệ quả:* `confronted_hoa = true`, cập nhật lời khai Hòa (`isRevised = true`), `note_hoa_confront` (*Lời khai*). Bắt buộc để mở khóa nộp Kết luận cuối.

### `ending_dialogue` — Kết thúc Tập 1 & Handoff sang Tập 2: Ga Bạch Liễu
- **Hòa:** “Tôi chịu trách nhiệm việc đã bịt phòng 13 và sửa hồ sơ. Tôi không biết Phúc đã đi đâu — chỉ biết căn phòng không còn đó khi đèn sáng lại.”
- **Khoa:** “Tôi cũng nhận phần tự dàn dựng tiếng gõ để kéo người tới. Nhưng tiếng vọng 00:13 và chiếc vé ghế 13 không phải thứ tôi tạo ra.”
- **Điều tra viên:** “Băng ghi âm và vé tàu chỉ dẫn đến Ga Bạch Liễu. Chưa có bằng chứng Phúc đã lên tàu, và dấu 13 nét trên vé vẫn chưa rõ nguồn gốc.”
- **Khoa:** “Vậy bước tiếp theo nằm ở nhà ga — lần này tôi không giấu gì nữa.”

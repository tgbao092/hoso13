# Kịch bản (Script) — Hồ Sơ 13 • Tập 2: Ga Bạch Liễu

> Đồng bộ 1:1 với `js/ep2/data.js`, `js/ep2/controller.js`, [GDD_Tap_2.md](GDD_Tap_2.md) và canon [Ke_hoach_thuc_hien_series_Ho_So_13_Master.pdf](../Ke_hoach_thuc_hien_series_Ho_So_13_Master.pdf).
> Điều tra viên giữ xưng hô trung tính giới tính (`bạn / điều tra viên`).

---

## Mở đầu (`EP2_INTRO_TEXT`)

- **Phụ đề âm:** `[tiếng phanh tàu kéo dài trong sương • chuông sân ga tắt ngang lúc 00:13]`
- **Lời dẫn:** “Bạch Liễu, đêm 15/11/2026. Chuyến tàu cuối dừng ở sân ga dù không có trong lịch chạy. Cặp hồ sơ từ Nhà Hát Màn Đen dẫn bạn tới đây — nhưng mọi lời khai vẫn phải tự kiểm chứng.”

---

## Chương 1 — Chuyến tàu ngoài lịch

### `linh_intro` — Gặp Linh tại Sân ga (lần đầu)
- **Linh:** “Bạn là người bên lưu trữ vừa từ Vọng Lâm xuống?”
- **Điều tra viên:** “Đúng vậy. Biên bản nói chuyến tàu cuối vừa dừng ở đây dù không có trong lịch chạy.”
- **Linh:** “Từ ba hôm nay, đúng gần nửa đêm tàu đều dừng lại. Đồng hồ mái che thì đứng ở 00:13 nhiều năm rồi. Cấp trên định cuối tháng tháo dỡ cả ga này.”
- **Điều tra viên:** “Cô trực gác ghi đêm nay. Có ai đụng vào cột đèn tín hiệu S-2 không?”
- **Linh:** “Không ai xuống ga giờ này cả. Chắc hệ thống điện cũ tự chập… hay lại là chuyện người ta vẫn đồn từ năm 2013.”
- **Điều tra viên:** “Tôi cần kiểm tra bảng lịch chạy, cột đèn S-2 và cả phòng trực bên trong.”
- **Linh:** “Phòng chờ đang mở. Tôi mở cửa hành lang phòng trực và trạm gác ghi khi bạn kiểm tra xong lịch chạy sân ga.”
- *Hệ quả:* `talked_to_linh = true`, lời khai ban đầu của Linh (`test_linh_1`), ghi chú `note2_linh_intro` (*Lời khai*).

### Phụ đề âm thanh Chương 1
- **Đồng hồ sân ga (`ev2_station_clock`):** `[âm thanh đồng hồ]` “Chuông sân ga gõ một tiếng ngắn dù kim đứng im ở 00:13.”
- **Cột tín hiệu S-2 (`ev2_signal_photo`):** `[tín hiệu đường sắt]` “Đèn tín hiệu S-2 hắt ánh đỏ xuống lớp sương đặc. Trên vỏ khóa sắt có vết trầy mới.”

---

## Chương 2 — Cuống vé chưa bấm

### `tung_first` — Gặp ông Tùng tại Phòng chờ & Quầy vé (lần đầu)
- **Điều tra viên:** “Ông Tùng, ông là người soát vé đêm 14 rạng sáng 15/11/2013?”
- **Tùng:** “Chuyện mười ba năm rồi. Đêm đó mất điện một lúc, xong tàu vẫn chạy rồi về thôi. Có gì lạ đâu.”
- **Điều tra viên:** “Tôi có ảnh chụp một chiếc vé ghế 13 xuất phát từ Vọng Lâm đêm ấy.”
- **Tùng:** “Nhiều khách mua vé xong rồi bỏ chuyến. Tôi không nhớ nổi ai với ai, mà làm ơn đừng kéo tôi vào mấy vụ thiếu cuống vé nữa.”
- *Hệ quả:* `talked_to_tung = true`, lời khai ban đầu của ông Tùng (`test_tung_1`).

### `tung_confront` — Đối chiếu với ông Tùng (điều kiện: có `ev2_phuc_ticket_ref`, `ev2_punch_register`, `ev2_shift_sheet`)
- **Điều tra viên:** “Bảng phân ca ghi chuyến cuối vào ga muộn lúc 00:52 ở ray số 1, ông chỉ thu 12 cuống vé bấm kìm BL-02. Còn mép vé ghế 13 này hoàn toàn nguyên vẹn.”
- **Tùng:** “Tôi ngại nói ra… sợ người ta bảo tôi già lú hoặc làm thất lạc vé. Nhưng đúng rồi, nếu không có vết tam giác khuyết lệch của kìm BL-02 thì vé ghế 13 đó chưa từng qua tay tôi.”
- **Điều tra viên:** “Vậy 13 phút mất điện trước khi tàu thật tới, chuyện gì đã xảy ra trên sân ga?”
- **Tùng:** “Khoảng 00:13, đèn tắt phụt. Tôi nghe rất rõ tiếng phanh tàu kéo dài từ phía ray số 2 — ngay trước mặt — nhưng quay ra thì sân ga trống trơn. Đến 00:52 chuyến tàu thật mới vào ray số 1.”
- **Điều tra viên:** “Ông có thấy ai ở dòng thứ 13 trong sổ hành khách không?”
- **Tùng:** “Không. Phần đó tôi không nhìn thấy. Tôi chỉ nhớ chắc chắn mình bấm đúng 12 cuống vé đêm đó.”
- *Hệ quả:* `confronted_tung = true`, sửa lời khai `test_tung_1` (`isRevised = true`), ghi chú `note2_tung_revised` (*Lời khai*).

### `minh_first` — Gặp ông Minh tại Phòng trực ga (lần đầu)
- **Điều tra viên:** “Ông Minh, ông phụ trách Ga Bạch Liễu cả năm 2013 lẫn hiện tại?”
- **Minh:** “Tôi giữ sổ sách đúng quy định. Đêm 14 rạng sáng 15/11/2013 có đúng 12 hành khách, khớp đủ 12 cuống vé.”
- **Điều tra viên:** “Vậy sao có dấu hiệu thiếu người trên chuyến cuối?”
- **Minh:** “Nếu điều tra viên định đổ chuyện ga sắp tháo dỡ cho sai phạm cũ thì không có bằng chứng đâu.”
- *Hệ quả:* `talked_to_minh = true`, lời khai ban đầu của ông Minh (`test_minh_1`).

---

## Chương 3 — Bàn tay ở cột tín hiệu S-2

### `linh_confront` — Đối chất Linh (điều kiện: có `ev2_driver_report`, `ev2_signal_photo`, `ev2_switch_key_log`, `ev2_grease_gloves`)
- **Điều tra viên:** “Biên bản tổ lái ghi tín hiệu đỏ cơ khí tại cột S-2 lúc 23:54. Sổ giao chìa có chữ ký cô cả ba đêm, còn đôi găng sau cần gạt dính dầu mỡ tươi.”
- **Linh:** “Tôi kéo cần S-2. Không phải do ma hay chập điện.”
- **Điều tra viên:** “Vì sao cô buộc chuyến tàu cuối dừng ngoài lịch?”
- **Linh:** “Cuối tháng họ dỡ ga, cắt hợp đồng hết. Tôi muốn tạo biên bản dừng khẩn để tuyến trên phải xuống kiểm tra sổ sách và trì hoãn tháo dỡ. Chỉ có vậy mới giữ được cả chỗ làm lẫn hồ sơ cũ.”
- **Điều tra viên:** “Lý do đó không xóa được trách nhiệm thao túng tín hiệu đường sắt. Tôi sẽ ghi rõ phần này vào hồ sơ.”
- **Linh:** “Tôi chịu trách nhiệm. Nhưng điều tra viên hãy kiểm tra phiếu đo nguồn rơ-le trong trạm gác ghi — lúc 00:13, dù tôi không đụng gì và cầu dao đã ngắt, bảng báo toa ray số 2 vẫn tự sáng.”
- *Hệ quả:* `confronted_linh = true`, sửa lời khai `test_linh_1` (`isRevised = true`), ghi chú `note2_linh_confess` (*Lời khai*).

### `minh_confront` — Đối chất ông Minh (điều kiện: có `ev2_passenger_ledger`, `ev2_minh_memo`, `ev2_archive_stub`, `ev2_punch_register`)
- **Điều tra viên:** “Tổng sổ bị sửa từ 13 thành 12, dòng số 13 bị cạo giấy, giấy nhắc tay của ông và tờ phiếu lưu có dấu 13 nét trong hộc thép đều đã khớp nhau.”
- **Minh:** “Đêm đó có 13 dòng nhưng Tùng chỉ nộp 12 cuống. Tôi sợ tuyến trên kỷ luật, cắt ngân sách rồi đóng ga ngay lập tức… nên tôi cạo dòng thứ 13 và cất phiếu thừa vào hộc gác ghi.”
- **Điều tra viên:** “Người bị xóa ở dòng 13 có phải quản lý sân khấu Phúc không?”
- **Minh:** “Tôi không biết người đó là ai. Tên trên phiếu đã bị tẩy trước khi tôi kịp đọc rõ. Và tôi nói thẳng, chuyện sửa sổ là lỗi của tôi — tôi nhận trách nhiệm trong báo cáo.”
- **Điều tra viên:** “Còn dấu 13 nét ở lề sổ và trên tờ phiếu?”
- **Minh:** “Tôi tưởng đó là ký hiệu kiểm kê cũ, nhưng không biết ai gạch. Nó xuất hiện sẵn ngay cạnh chỗ trống bị xóa.”
- *Hệ quả:* `confronted_minh = true`, sửa lời khai `test_minh_1` (`isRevised = true`), ghi chú `note2_minh_confess` (*Lời khai*).

---

## Chương 4 — Toa tàu cuối (Tiếng vọng 00:13 — 3 nhịp / 45 giây)

- **Vào cửa (`enterEchoCar`):** `[tiếng phanh tàu không rõ nguồn]` “Sương lạnh tràn dọc ray số 2. Bảng báo toa dừng ở 00:13 — bạn có 45 giây trước khi cánh cửa toa khép lại.”
- **Nhịp 1 (`ep2_echo_car_beat1.png`, 45–31s):** Cửa toa bên trái hé mở ra làn sương sân ga, ô cửa sổ giữa trống.
- **Nhịp 2 (`ep2_echo_car_beat2.png`, 30–16s):** `[tiếng vọng không rõ nguồn]` “Ngoài ô cửa kính giữa, một bóng dáng tối quay lưng thoáng hiện trong sương rồi mờ dần — không lộ mặt.”
- **Nhịp 3 (`ep2_echo_car_beat3.png`, 15–0s):** `[nhiễu sóng radio]` “Cửa toa sau lưng biến mất thành vách thép liền mạch. Tiếng rè phát thanh vọng lại từ chiếc đài cũ.”
- **Đài thu sóng không pin (`ev2_dead_radio`):** `[nhiễu sóng radio]` “Khoang pin trống rỗng nhưng kim dò sóng vẫn rung nhẹ khi tiếng vọng chạy qua.”
- **Phiếu hành khách dưới bàn (`ev2_radio_slip`):** *Ghi chú `note2_radio_slip` (`Chưa biết`):* Phiếu không ghi tên, góc có dấu 13 nét, mặt sau ghi **`FM 91.3 • Kênh Đêm` (Đài Khuya)**. Không chứng minh phiếu này thuộc về Phúc.

---

## Chương 5 — Tần số trong sương & Kết thúc Tập 2

### Giải mã tần số Đài Khuya (`FM 91.3 • Kênh Đêm`)
- **Phụ đề âm thanh khi dò đúng:** `[tần số FM 91.3 — Kênh Đêm]` “...đèn đỏ không dừng được chuyến này... Nếu còn ai nghe thấy từ Bạch Liễu, hãy tìm phòng máy đã mất điện... Đài Khuya...”
- *Hệ quả:* `solved_radio_tuning = true`, ghi chú `note2_radio_solved` (*Đã xác nhận*).

### `ending_dialogue` — Kết thúc Tập 2 & Handoff sang Tập 3: Đài Khuya
- **Linh:** “Tôi nhận trách nhiệm việc kéo cần S-2 lúc 23:54 để buộc tàu dừng. Nhưng ánh đèn lúc 00:13 và toa tàu trong sương trên ray số 2 không phải việc tôi làm.”
- **Minh:** “Tôi cũng nhận lỗi đã xóa dòng thứ 13 trong sổ năm 2013 và sửa tổng thành 12. Cho tới hôm nay tôi vẫn không biết tên người trên dòng đó.”
- **Tùng:** “Vé ghế 13 của Phúc chưa bao giờ qua kìm bấm BL-02 của tôi. Vậy đừng kết luận cậu ấy đã lên chuyến tàu 00:52.”
- **Điều tra viên:** “Vụ việc tại ga đã khép: tàu dừng năm 2026 do Linh, sổ bị xóa năm 2013 do ông Minh, vé của Phúc chưa được soát. Còn dấu 13 nét lặp lại cạnh khoảng trống và tần số FM 91.3 trên phiếu hành khách dẫn thẳng tới Đài Khuya — đó là câu hỏi duy nhất mang sang Hồ Sơ 3.”

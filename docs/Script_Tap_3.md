# Kịch bản (Script) — Hồ Sơ 13 • Tập 3: Đài Khuya

> **Trạng thái nguồn:** **`[Đề xuất kịch bản — chưa tích hợp vào code]`**. Đồng bộ 1:1 với [GDD_Tap_3.md](GDD_Tap_3.md) và đối chiếu canon [Ke_hoach_thuc_hien_series_Ho_So_13_Master.pdf](../Ke_hoach_thuc_hien_series_Ho_So_13_Master.pdf).
> Điều tra viên giữ xưng hô trung tính giới tính và không khóa tiểu sử (`bạn / điều tra viên / bên lưu trữ`).
> **Ranh giới canon:** Đầu mối duy nhất từ Tập 2 là `FM 91.3 • Kênh Đêm`. Không xác nhận giọng nói là Phúc, không xác nhận Phúc đã lên tàu/còn sống/đã chết hay dòng `#13` ở ga là Phúc, và **không** giải nghĩa dấu 13 nét (để dành Tập 4).

---

## Mở đầu (`EP3_INTRO_TEXT`)

- **Phụ đề âm:** `[tiếng nhiễu sóng FM kéo dài • ba tiếng gõ khô từ góc trái rồi tắt ngang đúng 00:13]`
- **Lời dẫn:** “Vọng Lâm, đêm 16/11/2026. Đầu mối duy nhất từ Ga Bạch Liễu — tần số FM 91.3 • Kênh Đêm — dẫn bạn tới khu phòng máy analog cũ của Đài Khuya. Điện lưới ở đây đã cắt từ năm 2022, nhưng gần nửa đêm vẫn có tiếng phát lên sóng.”

---

## Chương 1 — Tần số trong phòng tắt điện

### `dung_intro` — Gặp Dũng tại Hành lang (lần đầu)
- **Dũng:** “Bạn là người bên lưu trữ theo đầu mối FM 91.3 tới đây?”
- **Điều tra viên:** “Đúng vậy. Khu phòng máy này đã cắt điện lưới bốn năm rồi — vì sao đêm qua vẫn nghe tín hiệu Kênh Đêm?”
- **Dũng:** “Tôi cũng không giải thích nổi. Gần nửa đêm là hành lang vang lên ba tiếng gõ đều, rồi radio ngoài đường lại bắt được sóng FM 91.3. Tuần tới người ta thanh lý sạch kho băng analog 2005–2015 rồi — nếu bạn không kiểm tra nhanh, mọi thứ sẽ mất trắng.”
- **Lựa chọn người chơi:**
  - *Lựa chọn A:* “Bạn là kỹ thuật viên bảo trì. Đêm qua bạn có vào Phòng Điều Khiển không?”
    - **Dũng:** “Tôi chỉ đi ngang khóa cửa hành lang. Mấy thiết bị cũ mốc meo cả rồi, có điện đâu mà bật.”
  - *Lựa chọn B:* “Tiếng gõ đó nghe từ loa cố định hay lan khắp phòng?”
    - **Dũng:** “Nghe rõ từ góc hành lang này đấy. Còn phía sau kính phòng thu… có lúc tiếng vọng kéo dài mà tôi không dám mở cửa vào.”
- **Điều tra viên:** “Tôi sẽ kiểm tra đồng hồ, loa hành lang, hồ sơ bàn giao và đối chiếu độc lập mọi lời khai.”
- **Dũng:** “Kho Băng Từ ở ngay bên cạnh đang mở, bà Lan cựu phát thanh viên đang chờ lấy giấy tờ cũ. Xem xong đồng hồ 00:13, loa hành lang và cặp bàn giao, tôi mở cửa Phòng Điều Khiển cho bạn.”
- *Hệ quả:* `talked_to_dung = true`, lời khai ban đầu của Dũng (`test3_dung_1`), ghi chú `note3_dung_intro` (*Lời khai*).

### Tương tác & Phụ đề âm Chương 1
- **Cặp hồ sơ bàn giao (`ev3_handoff_packet`):**
  - *Phụ đề/mô tả:* Cặp hồ sơ từ Ga Bạch Liễu ghi đầu mối duy nhất `FM 91.3 • Kênh Đêm`, kèm ghi chú chuyển tiếp của Khoa (nhắc nhở kiểm chứng độc lập, không mặc định đáng tin) và **bản sao phổ sóng** trích từ băng Tập 1 (bản gốc vẫn ở Phòng 13 Nhà Hát Màn Đen).
  - *Ghi chú `note3_handoff` (`Đã xác nhận` / cảnh báo):* Bản sao phổ sóng chỉ dùng tham chiếu nhịp/cụm từ; không đủ chuẩn giám định sinh trắc giọng nói và không chứng minh người nói ở Đài Khuya là Phúc.
- **Đồng hồ studio (`ev3_studio_clock`):** `[âm thanh đồng hồ]` “Đồng hồ tường tắt nguồn vẫn kêu một nhịp khô khốc. Kim dừng cứng ở 00:13.”
  - *Ghi chú `note3_clock` (`Đã xác nhận`):* Mốc `00:13` lặp lại giống nhà hát và sân ga; chưa tự giải thích nguồn phát sóng.
- **Loa kiểm âm hành lang (`ev3_corridor_speaker`):** `[loa hành lang • ba tiếng gõ khô, đều, cố định từ góc trái]` “Ba tiếng gõ đập gọn, khô và lặp đúng chu kỳ phát thẳng ra từ củ loa kiểm âm góc trái. Dây đồng nối vào còn khá mới.”
  - *Ghi chú `note3_corridor_speaker` (`Đã xác nhận`):* Phát hiện âm gõ giả có hướng rõ ràng từ loa trái — nghi vấn trò dàn dựng hiện tại; chưa giải thích được tiếng vọng không rõ hướng phía sau kính.
- **Tiếng vọng thoáng qua sau kính phòng thu:** `[tiếng vọng 00:13 • lan rộng sau kính phòng thu, không xác định được hướng]` “Một đợt vang trầm trôi rộng sau lớp kính cách âm, không phát ra từ loa trái và không thể xác định vị trí nguồn.”
  - *Ghi chú `note3_first_echo` (`Chưa biết`):* Âm vọng khác hẳn đặc tính vật lý của loa hành lang góc trái — tách riêng để kiểm chứng bằng bàn phân tích sóng.

*(Điều kiện mở khu kỹ thuật `unlocked_tech_wing`: đã nói chuyện Dũng + kiểm tra `ev3_studio_clock`, `ev3_corridor_speaker`, `ev3_handoff_packet`.)*

---

## Chương 2 — Ca trực quá nửa đêm

### `lan_first_no_log` — Gặp bà Lan tại Kho Băng Từ khi CHƯA có `ev3_broadcast_log_2013`
- **Điều tra viên:** “Bà Lan, đêm 14 rạng sáng 15/11/2013 bà trực Kênh Đêm tại đây?”
- **Lan:** “Lâu rồi. Đúng 00:13 mất điện là tôi đóng máy, rời khỏi đài ngay. Tôi không ở lại nên không nghe hay thấy gì khác thường cả.”
- **Điều tra viên:** “Trong kho băng này còn lưu nhật ký phát sóng đêm đó không?”
- **Lan:** “Mấy sổ cũ xếp ở kệ bên kia. Điều tra viên cứ tự xem, đừng bắt tôi nhớ lại những chuyện không chắc.”
- *Hệ quả:* `talked_to_lan = true`, lời khai ban đầu (`test3_lan_1`), chưa nhắc tới mốc `00:32`.

### `lan_first` — Gặp bà Lan khi ĐÃ có `ev3_broadcast_log_2013`
- **Điều tra viên:** “Nhật ký phát sóng đêm 15/11/2013 có chữ ký chốt ca của bà lúc 00:32 — không phải rời đi lúc 00:13.”
- **Lan:** “Tôi… nán lại chờ điện lên để khóa cửa kho thôi. Chuyện đó không có nghĩa tôi biết vì sao người ta nói có giọng lạ trên sóng.”
- **Điều tra viên:** “Bà có viết báo cáo lỗi kỹ thuật nào trong 13 phút mất điện không?”
- **Lan:** “Tôi không muốn nộp giấy tờ kỳ quặc để người ta bảo mình bịa chuyện… Nếu còn giữ nháp thì cũng chỉ nằm trong ngăn bàn phòng đợi.”
- *Hệ quả:* `talked_to_lan = true`, mở gợi ý tìm `ev3_studio_fault_slip`.

### `lan_confront` — Đối chất bà Lan (điều kiện: có `ev3_broadcast_log_2013` và `ev3_studio_fault_slip`)
- **Điều tra viên:** “Chữ ký chốt ca 00:32 và phiếu báo lỗi viết tay lúc 00:19 cho thấy bà đã ở lại trong lúc mất điện và nghe thấy tín hiệu bất thường.”
- **Lan:** “Tôi sợ nói ra thì bị quy lỗi để sóng lạ lọt lên đài hoặc bị cười nhạo. Nhưng giấy tôi tự viết thì tôi không chối nữa.”
- **Lựa chọn người chơi:**
  - *Lựa chọn A:* “Hãy tách rõ bà nghe thấy gì, thấy ai không, và phần nào bà không chắc.”
    - **Lan:** “Khoảng 00:19, điện vẫn tắt. Qua chiếc tai nghe không cắm nguồn, tôi **nghe** nhịp ba tiếng vang rộng khắp phòng — không đoán được từ hướng nào — rồi một đoạn giọng nói bị nhiễu sóng nặng.”
  - *Lựa chọn B:* “Bà có nhận ra giọng đó là ai hay có giống quản lý sân khấu Phúc không?”
    - **Lan:** “Tôi nói thẳng: **tôi không nhìn thấy ai và không thể nhận ra giọng ai cả.** Sóng bị rè và méo nặng, tôi không dám khẳng định đó là Phúc hay bất cứ ai khác. Đến 00:26 có điện thì phòng thu vẫn trống trơn, 00:32 tôi ký chốt ca rồi về. Chuyện cuộn băng sau đó tôi không biết.”
- *Hệ quả:* `confronted_lan = true`, sửa lời khai `test3_lan_1` (`isRevised = true`), ghi chú `note3_lan_revised` (*Lời khai — nêu rõ giới hạn trí nhớ*).

### `son_first_no_inventory` — Gặp ông Sơn tại Phòng Điều Khiển (sau `unlocked_tech_wing`, CHƯA có `ev3_tape_inventory_2013`)
- **Điều tra viên:** “Ông Sơn, khu phòng máy này đã cắt điện lưới từ năm 2022 và sắp thanh lý kho băng. Trước đây còn hồ sơ lưu kiểm nào sót lại không?”
- **Sơn:** “Băng hỏng cũ thì hủy đúng quy trình từ lâu rồi, không còn gì đáng giữ đâu. Điều tra viên muốn kiểm tra giấy tờ thì cứ tự xem sổ mục lục bên Kho Băng Từ.”
- *Hệ quả:* `talked_to_son = true`, lời khai ban đầu (`test3_son_1`), **không** nhắc tới dòng `#13` hay dấu 13 nét trước khi người chơi nhìn thấy sổ.

### `son_first` — Gặp ông Sơn tại Phòng Điều Khiển (sau `unlocked_tech_wing`, ĐÃ có `ev3_tape_inventory_2013`)
- **Điều tra viên:** “Ông Sơn, sổ kiểm kê kho băng năm 2013 có dòng thứ 13 bị gạch sửa ‘đã hủy’.”
- **Sơn:** “Đài cắt điện, thiết bị thanh lý dần, băng hỏng thì hủy đúng quy trình thôi. Không còn cuộn Reel #13 nào ở đây đâu.”
- **Điều tra viên:** “Nhưng dòng bị gạch lại nằm ngay sát dấu 13 nét hằn ở lề sổ.”
- **Sơn:** “Ký hiệu kiểm kê cũ nào đó, tôi không rành. Điều tra viên nên kiểm tra xem đứa nào đang nghịch sóng hiện nay thì hơn.”
- *Hệ quả:* `talked_to_son = true`, lời khai ban đầu (`test3_son_1`).

---

## Chương 3 — Bộ phát 23:50 & Cuộn băng bị gạch tên

### Kiểm tra bàn phân tích sóng (`ep3_audio_forensics` — Câu đố 1)
- **Phụ đề/sóng trực quan:**
  - Kênh A (`23:50 • Hành lang`): `[loa hành lang • cố định góc trái]` “Ba tiếng gõ khô, đều nhau, tệp WAV `44.1 kHz` lặp vòng.”
  - Kênh B (`00:13 • Sau kính phòng thu`): `[tiếng vọng 00:13 • lan rộng không định hướng]` “Ba tiếng vọng dài, dải tần nhiễu analog, phủ đều hai kênh không có tâm phát.”
- *Hệ quả khi giải đúng:* `solved_audio_forensics = true`, ghi chú `note3_audio_split` (*Đã xác nhận*): tách biệt rõ âm gõ giả có hướng năm 2026 khỏi tiếng vọng thật không rõ hướng.

### `dung_confront` — Đối chất Dũng (điều kiện: `ev3_corridor_speaker`, `ev3_mini_transmitter`, `ev3_access_log_2026`, `solved_audio_forensics`)
- **Điều tra viên:** “Loa kiểm âm nối dây mới ở góc trái, bộ phát FM mini chạy pin cài tệp WAV 44.1 kHz lúc 23:50, và nhật ký quẹt thẻ bốn đêm 12–15/11/2026 đều chỉ về bạn.”
- **Lựa chọn người chơi:**
  - *Lựa chọn A:* “Bạn dựng câu chuyện ‘Đài Ma 91.3’ để ép hoãn thanh lý kho băng đúng không?”
    - **Dũng:** “Đúng… tôi lắp bộ phát pin và đấu loa gõ khô hành lang. Tuần tới họ bán phế liệu hết kho băng 2005–2015, gửi đơn xin giữ họ gạch thẳng. Tôi nghĩ có tin đồn phát sóng ma thì bên lưu trữ mới xuống.”
  - *Lựa chọn B:* “Mục tiêu giữ tư liệu có hợp pháp hóa việc phát sóng trái phép và đánh lạc hướng điều tra viên không?”
    - **Dũng:** “Không. Tôi nhận trách nhiệm việc phát sóng lúc 23:50 và dựng tiếng gõ hành lang — cứ ghi thẳng vào biên bản.”
- **Dũng:** “Nhưng có một điều tôi không hề làm: đêm nay sau khi rút pin bộ phát, tôi đo vẫn thấy xung ngắn trên FM 91.3 lúc 00:13. Tiếng vọng sau kính phòng thu không phát ra từ cái loa của tôi. Tôi mở ngăn bàn nháp đơn thanh lý cho bạn xem, nhưng đừng tin tôi suông — cứ tự kiểm chứng phiếu đo trong Phòng Máy Phát.”
- *Hệ quả:* `confronted_dung = true`, sửa lời khai `test3_dung_1` (`isRevised = true`), ghi chú `note3_dung_confess` (*Lời khai*), mở khóa `ev3_dung_draft`.

### Phòng Máy Phát (`ev3_power_isolation_cert` & Câu đố 2 `ep3_filter_cabinet`)
- **Phiếu cắt điện & đo tách nguồn (`ev3_power_isolation_cert`):** `[máy đo sóng]` “Điện lưới cắt từ năm 2022. Đã tháo rời bộ phát pin của Dũng — kim đo vẫn giật nhẹ trên dải FM 91.3 đúng lúc 00:13.”
- **Mở tủ niêm phong sau khi cô lập mạch:** `[chốt thép mở]` “Ngăn tủ 2013 bung chốt: bên trong có băng in cảm biến ăng-ten (`ev3_tx_log_2013`), biên bản rút băng có chữ ký ông Sơn (`ev3_son_removal_memo`) và vỏ băng `Reel #13` tem bị cào, dấu 13 nét, ghi tốc độ `7.5 IPS` (`ev3_reel13_casing`).”

### `son_confront` — Đối chất ông Sơn (điều kiện: `ev3_tape_inventory_2013`, `ev3_son_removal_memo`, `ev3_reel13_casing`)
- **Điều tra viên:** “Sổ kiểm kê ghi ‘đã hủy’, nhưng biên bản ký tên ông và vỏ băng Reel #13 vẫn nằm nguyên trong tủ niêm phong Phòng Máy Phát.”
- **Sơn:** “Đêm 15/11/2013, cảm biến ăng-ten báo có sóng mang ngược trên FM 91.3 ngay lúc sập điện. Tôi sợ thanh tra tần số đổ lỗi cho ca kỹ thuật rồi đóng đài phạt nặng… nên tôi rút băng Reel #13, ghi khống đã hủy và cất biên bản vào tủ khóa.”
- **Điều tra viên:** “Giọng nói trong cuộn băng đó là ai? Và dấu 13 nét trên lề sổ cùng vỏ băng do ai đánh?”
- **Sơn:** “Tôi không nghe rõ được ai nói cả, tiếng rè quá nặng — đừng gán tên ai vào đó, tôi không biết. Dấu 13 nét thì đã hằn sẵn cạnh chỗ bị gạch bỏ, tôi không biết ai khắc hay mang nghĩa gì. Tôi chỉ gửi bản danh mục đối chiếu về Kho Lưu Trữ thị trấn rồi khóa tủ lại. Chuyện sửa sổ là lỗi của tôi — tôi nhận trong hồ sơ.”
- *Hệ quả:* `confronted_son = true`, sửa lời khai `test3_son_1` (`isRevised = true`), ghi chú `note3_son_confess` (*Lời khai*), hoàn tất điều kiện thứ 5 mở đèn `ON AIR` vào **Buồng Thu Tĩnh (`echo_booth`)**.

---

## Chương 4 — Buồng Thu Tĩnh (Tiếng vọng `00:13` — 3 nhịp / 45 giây)

- **Vào cửa (`enterEchoBooth`):** `[tiếng vọng 00:13 • không định hướng]` “Đèn phòng thu hắt ánh lạnh. Âm nền tắt lịm, đồng hồ chuyển sang 00:13 — bạn có 45 giây trước khi cửa cách âm khép lại.”
- **Nhịp 1 (`ep3_echo_booth_beat1.png`, 45–31s):** Cửa lối ra bên trái còn mở, ô kính cách âm giữa nhìn sang Phòng Điều Khiển trống trải.
- **Nhịp 2 (`ep3_echo_booth_beat2.png`, 30–16s):** `[tiếng vọng 00:13 • nhiễu sóng FM]` “Ngoài lớp kính cách âm, một bóng dáng tối quay lưng thoáng hiện rồi mờ vào bóng tối — không lộ mặt, không xác định được danh tính.”
- **Nhịp 3 (`ep3_echo_booth_beat3.png`, 15–0s):** `[tiếng vọng 00:13 • nhịp ba tiếng lan rộng không rõ hướng]` “Cánh cửa bên trái biến mất thành vách mút tiêu âm liền mạch kèm viền sương xanh mờ. Ba tiếng vọng rộng dội khắp buồng không rõ hướng.”
- **Micro không dây nguồn (`ev3_dead_mic`):** `[nhiễu sóng radio]` “Giắc nguồn đã tháo rời và không có pin, nhưng kim VU vẫn rung nhẹ khi tiếng vọng đi qua.” (`note3_dead_mic`, *Chưa biết*)
- **Cuộn băng lưu kiểm gốc (`ev3_reel13_tape`):** `[băng từ analog]` “Cuộn băng `Reel #13` thật còn nằm trên giá máy. Ghi nhãn: bản lưu kiểm sóng mang ngược `15/11/2013`.” (`note3_reel13_found`, *Đã xác nhận*)
- **Phiếu mã cuối tín hiệu (`ev3_archive_code_slip`):** *Ghi chú `note3_archive_slip` (`Đã xác nhận` tọa độ / `Chưa biết` ý nghĩa dấu 13 nét):* Góc phiếu mang dấu 13 nét; mặt trong đánh máy rõ **`KLT-13B • Kho Lưu Trữ Thị Trấn`**.

*(Hết 45 giây chỉ đưa điều tra viên trở về `control_room`, luôn vào lại được qua cửa kính đèn `ON AIR` — không softlock.)*

---

## Chương 5 — Giải lọc cuộn băng `Reel #13` & Kết thúc Tập 3

### `tape_decode_playback` — Bản chép cuộn băng sau Câu đố 3 (`7.5 IPS` + `Lọc 60 Hz`)
- **Đoạn 1:** `[tiếng vọng 00:13 • nhịp ba tiếng vang rộng không định hướng]` *“Tùng… tùng… tùng…”* — kéo dài và phủ đều hai kênh, không có điểm phát cố định như loa hành lang.
- **Đoạn 2:** `[giọng nói nhiễu nặng — chưa xác định danh tính]` *“…phòng máy mất điện… chuyến cuối… không có tên trên danh sách…”*
  - *Ghi chú `note3_voice_compare` (`Giả thuyết` / `Chưa biết`):* Cụm từ rời và nhịp ngắt gợi liên hệ bề mặt với bản sao phổ sóng từ Tập 1 (`ev3_handoff_packet`), **nhưng dải tần bị méo quá nặng — tuyệt đối chưa thể xác nhận người nói là Phúc**.
- **Đoạn 3:** `[tín hiệu mã hóa cuối băng]` *“Lưu trữ… ngăn hồ sơ… K — L — T — 1 — 3 — B… Kho Lưu Trữ thị trấn…”*
- *Hệ quả:* `solved_tape_decode = true`, ghi chú `note3_reel_decoded` (*Đã xác nhận* nhịp 3 tiếng tồn tại từ 2013 & mã `KLT-13B`).

### `ending_dialogue` — Kết thúc Tập 3 & Handoff sang Tập 4: Kho Lưu Trữ
- **Dũng:** “Tôi nhận trách nhiệm lắp bộ phát pin 23:50 và loa gõ khô hành lang. Thứ vang lên lúc 00:13 và cuộn băng năm 2013 không phải thứ tôi tạo ra.”
- **Lan:** “Tôi đã nói rõ phần tôi nghe lúc 00:19 và phần tôi không chắc. Tôi không nhìn thấy ai, cũng không nhận ra giọng người nói.”
- **Sơn:** “Tôi nhận lỗi đã gạch khống dòng #13 trong sổ và giấu băng Reel #13. Cho tới hôm nay tôi vẫn không biết người nói là ai hay dấu 13 nét mang nghĩa gì.”
- **Điều tra viên:** “Vụ việc tại Đài Khuya đã khép: bản phát 23:50 và âm gõ khô hướng trái là do Dũng; tiếng vọng ba nhịp không rõ hướng tồn tại từ bản phát 2013; bà Lan ở lại tới 00:32 và ông Sơn giấu băng `Reel #13`. Giọng nói trên băng vẫn chưa xác định danh tính — không được kết luận là Phúc hay suy diễn anh còn sống, đã chết hay đã lên tàu. Dấu 13 nét vẫn để mở. Đầu mối duy nhất chuyển sang Hồ Sơ 4 là mã ngăn **`KLT-13B`** tại **Kho Lưu Trữ thị trấn**.”

---

## Phụ lục `EP3_HINTS` — 3 mức gợi ý (chống softlock)

| Nhóm gợi ý | Mức 1 (nhẹ) | Mức 2 (trung bình) | Mức 3 (rõ) |
| :--- | :--- | :--- | :--- |
| **`chapter1`** (Chương 1) | Khám phá Hành lang: gặp Dũng, kiểm tra đồng hồ `00:13` và cặp hồ sơ bàn giao. | Kiểm tra thêm chiếc loa kiểm âm ở góc trần trái hành lang để tách hướng âm thanh. | Đủ Dũng + `ev3_studio_clock` + `ev3_corridor_speaker` + `ev3_handoff_packet` sẽ mở cửa Phòng Điều Khiển và Phòng Máy Phát. |
| **`audio_forensics`** (Câu đố 1) | So sánh chỉ báo hướng âm (L/R vs Toàn hướng) và định dạng tệp trên bàn phân tích sóng. | Âm gõ hành lang chỉ dội từ kênh trái và lặp WAV `44.1 kHz`; tiếng vọng `00:13` phủ đều không định hướng. | Chọn: âm gõ hành lang = khô có hướng trái; phát `23:50` = WAV pin `44.1 kHz`; tiếng vọng `00:13` = lan rộng không định hướng 2013. |
| **`dung_trace`** (Đối chất Dũng) | Cần tách rõ trò phát lúc `23:50` khỏi hiện tượng `00:13`. | Thu đủ loa hành lang, bộ phát FM mini dưới bàn Điều Khiển, sổ quẹt thẻ `2026` và giải Câu đố 1. | Quay lại Hành lang gặp Dũng để đối chất và mở ngăn nháp đơn thanh lý. |
| **`filter_cabinet`** (Câu đố 2) | Để đọc mạch năm 2013, trước hết phải ngắt đường điện lưới cũ. | Sau khi cô lập lưới, bỏ qua nguồn nhiễu `23:50` rồi mới khóa lọc tần `FM 91.3`. | Thứ tự đúng: `Cô lập điện lưới` → `Tắt nhánh 23:50` → `Khóa lọc FM 91.3` → `Mở chốt tủ niêm phong`. |
| **`echo_booth`** (Buồng Thu Tĩnh) | Hoàn tất Câu đố 1, đối chất Dũng, đối chất Lan, Câu đố 2 và đối chất Sơn để đèn `ON AIR` mở cửa. | Mỗi lần vào có 45 giây qua 3 nhịp; hết giờ chỉ quay về Phòng Điều Khiển và luôn vào lại được. | Nhặt đủ Micro không nguồn, cuộn băng `Reel #13` trên giá máy và phiếu mã `KLT-13B` dưới bàn thu. |
| **`tape_decode`** (Câu đố 3) | Kiểm tra thông số tốc độ ghi trên vỏ băng `ev3_reel13_casing` tìm thấy trong tủ niêm phong. | Chọn `7.5 IPS` và bật `Lọc 60 Hz` để bản chép cuối băng hiện rõ mã ngăn. | Xếp đúng thứ tự: `Nhịp ba tiếng vang rộng` → `Đoạn thoại nhiễu chưa rõ người nói` → `Mã cuối tín hiệu KLT-13B`. |
| **`timeline`** (Câu đố 4) | Tách riêng bản phát giả của Dũng năm 2026 (`23:50`) khỏi đêm mất điện `14–15/11/2013`. | Bà Lan nghe tiếng vọng lúc `00:19` và ký chốt lúc `00:32`; ông Sơn cất giấu băng sáng `15/11/2013`. | Không chọn thẻ bẫy khẳng định *"Phúc tới đài phát sóng trực tiếp bằng giọng thật"*. |
| **`deduction`** (Câu đố 5) | Kiểm tra đủ 5 khóa bắt buộc: Timeline, 4 nhóm chứng cứ, đối chất Dũng, đối chất Sơn, giải lọc `Reel #13`. | Nhớ ranh giới canon: không xác nhận giọng nói là Phúc và không giải nghĩa dấu 13 nét tại Tập 3. | Đáp án `q1`–`q5`: `Dũng` → `Không đủ chứng cứ — danh tính chưa xác định` → `Ông Sơn` → `Nhịp 3 tiếng vang rộng không rõ hướng có từ 2013 (khác loa gõ giả có hướng)` → `Kho Lưu Trữ thị trấn — KLT-13B`. |

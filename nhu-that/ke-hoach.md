# Kế hoạch nâng cấp hình ảnh "Như Thật" — Hồ Sơ 13: Tập 1 (Nhà Hát Màn Đen)

## 1. Khoảnh khắc đã chọn (Ánh sáng & Không khí chủ đạo)
> **00:13 đêm mưa lạnh vừa tạnh tại Nhà Hát Màn Đen (thị trấn Vọng Lâm, 14/11/2026) — điện lưới cũ chập chờn dưới các bóng đèn dây tóc vàng ấm 2600K–2800K rọi chéo qua lớp bụi ẩm, đối lập với bóng tối xanh xám lạnh 6500K–8000K từ khe tường cũ, trần cao và ánh xanh băng ma mị 9000K của Tiếng Vọng 00:13.**

Mọi quyết định về ánh sáng, nhiệt độ màu, vật liệu PBR, độ nhám, sương khói và hậu kỳ ống kính cho cả 7 phòng (+ cầu thang kỹ thuật) đều xoay quanh khoảnh khắc này và giữ nguyên 100% canon GDD cũng như gameplay/điều khiển/câu đố.

## 2. Chẩn đoán 10 lỗi lộ đồ giả từ ảnh gốc (`nhu-that/truoc-1..8.png`)
1. **Ánh sáng bẹt, thiếu nguồn sáng chính và tương phản yếu**: Đèn treo trần, đèn bàn văn phòng, đèn hành lang và đèn pin `[F]` không tạo vùng sáng định hướng rõ ràng; trần nhà tối đen cắt gắt; sân khấu khán phòng bị vệt sáng nửa vòng tròn cắt cứng giả tạo (`truoc-4`).
2. **Không có bóng đổ và bóng tiếp xúc (AO)**: Mọi đồ vật và nhân vật (Khoa, quầy vé, bàn hậu trường, ghế khán phòng, tủ hồ sơ, chân tường) đều có cảm giác trôi lơ lửng trên sàn.
3. **Hình khối thô hộp vuông sắc cạnh 90°**: Quầy vé sảnh là mấy khối hộp nâu trơn (`truoc-1`, `truoc-3`), rèm sân khấu là tấm bảng sọc phẳng, ghế khán phòng là tấm chữ nhật cứng (`truoc-4`), đèn bàn văn phòng hình hộp giày (`truoc-5`), bàn hậu trường chân que và tủ lưới thép đen kịt (`truoc-8`).
4. **Viền mực đen đồng nhất (`enableEdgesRendering`)**: Đường viền đen cơ khí bao quanh mọi khối hộp làm cảnh giống mô hình SketchUp/hoạt hình thay vì ảnh thật.
5. **Nhân vật cận cảnh thiếu chi tiết & lệch phong cách**: Khoa cận cảnh nhựa/đất sét mịn, tóc mũ cứng (`truoc-3`); Bà Hòa và Bà Vân trong văn phòng bị tắt IBL + phủ emissive phẳng nên nhìn như hình cắt bìa 2D dán vào phòng 3D (`truoc-5`).
6. **Vật liệu phẳng `StandardMaterial`, không có PBR**: Tường bong tróc phẳng lì thiếu normal nổi khối; kim loại tay nắm/đồng hồ/tủ thép đen hoặc vàng bẹt không có môi trường soi; gương Phòng 13 bẹt như tranh vẽ thiếu phản chiếu Fresnel; sàn gỗ và nhung thiếu biến thiên độ nhám & sheen.
7. **Lặp texture và nhân bản lộ liễu**: Tường bong tróc bị lật đối xứng kiểu vết mực Rorschach (`truoc-3`, `truoc-1`); 10 cánh cửa phòng hóa trang giống hệt nhau từng vết bẩn (`truoc-6`).
8. **Không khí trống rỗng, thiếu chiều sâu & bụi sáng**: Không có nón sáng thể tích (volumetric light cone), bụi lơ lửng rõ trong luồng sáng, vệt ẩm chân tường/góc trần, hay đồ đạc kể chuyện.
9. **Giao diện HUD dày hộp che khuất cảnh 3D**: Các thanh viền đậm, hộp phụ đề và gợi ý điều khiển đè lên điện thoại văn phòng (`truoc-5`), thảm sảnh (`truoc-1`) và gương/manh mối Phòng 13 (`truoc-7`).
10. **Lỗi lặt vặt trong cảnh**: Dây cáp sáng xanh bất thường trên sàn hậu trường (`truoc-8`), khe sáng dọc lọt mép cửa gương hành lang (`truoc-6`), bảng vá tường trôi hình chữ H (`truoc-6`), hộp xanh phẳng và trụ xám thô trong Phòng 13 (`truoc-7`).

## 3. Danh sách 36 prompt áp dụng (đủ 14 prompt bắt buộc + Kinh dị trong nhà + Nhà cũ Việt Nam + Nhẹ máy)

### A. Ánh sáng & màu (8 prompt)
- **#1 (Bắt buộc) Một nguồn sáng chính**: Mỗi phòng xác lập một nguồn đèn chính mạnh rõ hướng (SpotLight định hướng rọi xuống/chéo) mạnh hơn ánh sáng phụ ít nhất 4 lần; bỏ ánh sáng bẹt tràn đều.
- **#2 (Bắt buộc) Màu như phim, không cháy**: Bật tính toán tuyến tính PBR, tone mapping ACES Filmic, cân phơi sáng đảm bảo <1% điểm ảnh trắng cháy và vẫn rõ hình trong bóng tối.
- **#4 (Bắt buộc) Bóng đổ dính chân**: Bật `ShadowGenerator` 2048×2048 PCF mềm cho đèn chính + bóng tiếp xúc dưới gầm đồ vật và chân nhân vật, chỉnh `bias`/`normalBias` hết sọc và hết hở chân.
- **#5 Đèn có hình dạng**: Chuyển đèn treo trần, đèn bàn, đèn sân khấu và đèn pin `[F]` sang vùng sáng định hình mềm (inner/outer cone + suy giảm vật lý theo bình phương khoảng cách), mỗi bóng đèn sáng đều thật sự rọi sáng xung quanh.
- **#6 (Bắt buộc) Khe hở phải tối**: Bật `SSAO2RenderingPipeline` bán kính 0,45 m ở nửa độ phân giải để làm tối chân tường, gầm ghế, kẽ cửa và dưới bàn.
- **#7 Ánh sáng dội**: Tạo đèn hắt mềm ấm/lạnh theo bề mặt chính (sàn gỗ, thảm đỏ, gương lạnh) hắt lên trần và vách để trần không đen kịt vô lý.
- **#8 Nhiệt độ màu đối nhau**: Đối lập đèn dây tóc vàng ấm 2700K với bóng râm/hắt lạnh xanh xám 7500K, giữ xanh băng 9000K làm màu nhấn duy nhất cho Tiếng Vọng 00:13.
- **#10 Tia nắng/luồng sáng có lý do**: Dựng nón sáng thể tích mờ mềm (custom Fresnel shader) xuyên từ chụp đèn trần, đèn sân khấu, khe cửa chớp văn phòng và trần Phòng 13.

### B. Vật liệu PBR (7 prompt)
- **#11 (Bắt buộc) Bỏ hết màu phẳng**: Chuyển toàn bộ vật liệu phòng sang `PBRMaterial` kèm đủ bộ albedo, normal, roughness và AO đúng tỉ lệ mét (sinh procedural từ texture WebP & shader).
- **#12 (Bắt buộc) Độ nhám loang lổ**: Trộn hai lớp nhiễu lớn/nhỏ làm lệch độ nhám `±0,18–0,25` trên tường, gỗ, sàn và da để bề mặt bắt sáng tự nhiên, hết nhựa.
- **#14 Kim loại phải có cái để soi**: Dựng bản đồ môi trường IBL nội thất (PMREM) để đồng thau (tay nắm, viền đồng hồ, thanh chắn), thép lưới tủ hậu trường, cần gạt phòng điều khiển có phản chiếu thật (`metallic ~ 0,9`).
- **#15 Tường cũ có tuổi**: Sinh bản đồ normal nổi gờ sơn bong cho tường vôi/gạch, thêm lớp ố nước chảy và dải bẩn chân tường cao 30 cm cùng ẩm mốc góc trần.
- **#16 Gỗ có vân, có hướng**: Thay toàn bộ mảng gỗ nâu trơn (quầy vé, bàn, tủ, cửa, khung) bằng vân gỗ PBR đúng thớ, lệch tông nhẹ giữa từng mảng và khe tối giữa tấm ván.
- **#18 Kính ra kính**: Kính tủ thông báo, ô kính quầy vé, kính quan sát phòng điều khiển và lớp kính nứt Phòng 13 dùng `PBRMaterial` phản chiếu Fresnel góc nghiêng, có bụi mịn và nhìn thấy chiều sâu bên trong.
- **#19 Vải có nếp, có sợi**: Bật lớp `sheen` nhung đỏ và normal dệt nhỏ trên rèm sân khấu, 50 ghế khán phòng, thảm dẫn lối và trang phục treo.

### C. Mặt đất & kiến trúc (3 prompt)
- **#21 (Bắt buộc) Mặt đất chiếm nửa màn hình**: Nâng cấp sàn ván gỗ & thảm với 3 tầng chi tiết (vết ố diện rộng, khe ván & vệt mòn lối đi bóng hơn, hạt gỗ mịn) và giảm lặp thị giác.
- **#27 Sàn nhà có dấu chân**: Tạo độ bóng mòn dọc lối đi chính giữa so với mép tường bụi bặm, thêm mảng vữa rơi, tờ giấy/chương trình cũ rải tự nhiên.
- **#28 Nhà có bề dày**: Bổ sung phào chỉ nổi, khuôn cửa vát dày, nẹp chân tường có khối, ổ khóa/bản lề, công tắc và đường ống kỹ thuật nổi.

### D. Hình khối & đồ vật (6 prompt)
- **#31 (Bắt buộc) Không còn cạnh sắc**: Bỏ toàn bộ viền mực hoạt hình `enableEdgesRendering`, bo/vát cạnh và thêm gờ phào bắt sáng cho quầy vé, khung cửa, bàn, ghế, rèm, đèn bàn và tủ.
- **#32 (Bắt buộc) Dùng model có sẵn chuẩn PBR**: Nâng cấp vật liệu của 3 model GLB có sẵn (`khoa.glb`, `hoa_seated.glb`, `van_standing.glb`) với IBL, đổ bóng thật, đặt sát sàn chuẩn mét và hết cảm giác bìa 2D.
- **#33 Không cái nào giống cái nào**: Tạo biến thiên màu sắc, độ nhám và góc nhẹ cho 10 cửa phòng hóa trang, 50 ghế khán phòng, thùng đạo cụ và mảnh vữa rơi.
- **#36 Đồ đạc kể chuyện**: Bổ sung chi tiết sống động đúng bối cảnh: chuông bấm quầy vé, cuộn vé cũ, tách trà & bút mực văn phòng, sổ sách đặt lệch, ghế chờ và báo cũ.
- **#37 Bàn tay chạm vào đâu**: Tạo điểm mòn sáng hơn và bóng hơn trên tay nắm đồng, thanh vịn, mép bàn làm việc, cần gạt ánh sáng và tay vịn ghế.
- **#39 Dây và ống**: Thêm dây điện võng tự nhiên theo đường dây xích, ống luồn dây nổi trên tường và bó dây sân khấu/hậu trường có vật liệu cao su thật.

### F. Nhân vật (2 prompt)
- **#57 Đáng sợ là thấy không rõ**: Giữ bóng Phúc trong gương Phòng 13 ngược sáng lạnh, mờ sau lớp kính nứt phản chiếu Fresnel và sương băng, không chiếu sáng bẹt.
- **#58 Mắt và da**: Tinh chỉnh PBR riêng cho vùng da (roughness 0,44 + ấm nhẹ), mắt (clearcoat bóng bắt đốm đèn chính), tóc và vải áo của Khoa, Bà Hòa và Bà Vân.

### H. Hạt & khí quyển (1 prompt)
- **#70 Bụi trong không khí**: Rải 120–200 hạt bụi mịn trôi chậm chỉ hiện rõ khi lọt qua luồng đèn sảnh, sân khấu, văn phòng, hành lang và Phòng 13.

### I. Ống kính, màu & giao diện (6 prompt)
- **#71 (Bắt buộc) Chọn ống kính**: Giữ chuẩn góc nhìn dọc 55° (tầm mắt 1,65 m tự nhiên, chỉnh được 45°–75°), không méo góc.
- **#72 (Bắt buộc) Khử răng cưa sạch**: Dùng `DefaultRenderingPipeline` HalfFloat với MSAA 4× (`samples: 4`) + FXAA để dây điện, song sắt, khung cửa hết răng cưa.
- **#74 (Bắt buộc) Loá sáng nhẹ**: Bloom ngưỡng cao tuyến tính (`threshold ~ 0.92`, `weight ~ 0.14`) chỉ bắt dây tóc bóng đèn, đồng hồ LED `00:13`, khe ánh sáng mà không làm mờ mù màn hình (1% điểm tối nhất < 35/255).
- **#76 Tối viền và nhiễu hạt**: Tối góc 14% mượt, hạt phim siêu mịn rõ nhẹ ở vùng tối và lệch màu mép ống kính <= 1 px.
- **#77 Đen không phải số 0**: Chỉnh bảng cong màu (`colorCurves`) nâng bóng tối nhẹ sang xanh mòng két trầm, vùng sáng ngả vàng ấm phim nhựa.
- **#80 Giao diện lùi lại**: Làm gọn HUD trong game (bỏ viền đậm/hộp nặng, giảm độ che chắn của phụ đề và gợi ý điều khiển, giữ nền kính mờ mỏng sát mép).

### J. Chuyển động (1 prompt)
- **#85 Hậu cảnh vẫn sống**: Khi người chơi đứng yên, ít nhất 5 yếu tố chuyển động nhẹ lệch nhịp: bụi bay, đèn dây tóc chập chờn tinh tế, sương/nón sáng thở nhẹ, rèm/dây đung đưa khẽ, kim giây đồng hồ 00:13 rung kẹt nhẹ và nhân vật thở/tuần tra.

### K. Nét Việt Nam (1 prompt)
- **#90 Nhà cũ Việt Nam**: Bổ sung công tắc ổ điện nổi vỏ nhựa cũ, dây điện chạy nẹp tường, lịch bloc/ảnh kỷ niệm cũ, gạch/chân tường ẩm mốc góc trần, lam gỗ cũ và lưới sắt kiểu nhà hát tỉnh lẻ Việt Nam.

### L. Nhẹ máy (3 prompt)
- **#91 (Bắt buộc) Đo rồi mới tối ưu**: Đo thời gian khung hình có đồng bộ GPU (`gl.readPixels`, 200 khung lấy trung vị) và đếm số draw call/tam giác trước và sau từng pha.
- **#93 Nửa độ phân giải là đủ**: Chạy SSAO2 và Bloom ở tỷ lệ `0.5`, chia sẻ texture/geometry và giữ số draw call gọn nhẹ (< 250).
- **#94 Tự hạ theo máy**: Thêm chọn 3 mức chất lượng **Đẹp / Vừa / Nhẹ** trong Tùy chọn + tự đo 60 khung đầu, nếu dưới 45 FPS tự giảm dần tỉ lệ vẽ (tối thiểu 0,7) → giảm bóng → tắt SSAO.

### M. Tự soi lỗi (96–100 — tối thiểu 3 vòng)
- **#96 (Bắt buộc) Soi chỗ chạm** + **#97 Soi đồ thiếu** + **#98 Soi chuyển động 8 khung** + **#99 Soi mắt lé 200px đen trắng** + **#100 Soi cạnh ảnh thật** xuyên suốt 3 vòng kiểm tra và sửa lỗi trước khi chốt `nhu-that/sau-1..8.png`.

## 4. Thứ tự thực hiện
1. **Ánh sáng & màu**: Pipeline PBR/IBL + ACES + MSAA + Bloom + SSAO2 + ShadowGenerator + chuyển đèn chính sang định hướng + nâng cấp đèn pin + bỏ viền mực hoạt hình.
2. **Hình khối**: Nâng cấp hình khối quầy vé, rèm pleated, ghế khán phòng, đèn bàn văn phòng, điện thoại, tay nắm đồng, tủ lưới thép hậu trường, phào nẹp cửa, công tắc & dây cáp.
3. **Vật liệu**: Chuyển 7 phòng sang `PBRMaterial` với bộ normal/roughness/AO sinh tự động + biến thiên độ nhám + kính Fresnel + nhung sheen + nâng cấp PBR 3 nhân vật GLB.
4. **Cảnh xung quanh & nét Việt Nam**: Đồ đạc kể chuyện, vết ẩm chân tường/góc trần, bụi vữa, dây điện võng, ổ điện nổi, sửa toàn bộ lỗi lặt vặt phát hiện ở Bước 2.
5. **Hiệu ứng, ống kính, UI & chuyển động**: Nón sáng thể tích, hạt bụi trong luồng sáng, hiệu ứng sống nền, tinh gọn HUD, nút 3 mức chất lượng Đẹp/Vừa/Nhẹ & auto-degrade.
6. **Tự soi 3 vòng**: Chụp đủ 8 góc + 4 hướng + cận cảnh chỗ chạm + ảnh mắt lé 200px + chuỗi 8 khung chuyển động, sửa sạch 5 lỗi nặng nhất mỗi vòng.

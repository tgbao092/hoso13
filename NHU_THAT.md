# NHƯ THẬT: 100 prompt nâng hình game

Của An À Ha (@anndaynee). Rút ra từ hai game Sài Gòn mình làm với Claude.

**Bạn chỉ cần:** thả file này vào Claude Code cùng thư mục game, rồi gõ ba chữ `nhìn như thật`.

Mấy câu ba chữ khác dùng được sau đó:

| Gõ | Claude làm |
| --- | --- |
| `nhìn như thật` | làm trọn quy trình bên dưới |
| `soi lại đi` | thêm một vòng soi lỗi và sửa |
| `nhẹ máy hơn` | giữ hình, tăng tốc độ (nhóm L) |
| `đổi sang đêm` | đổi giờ, dựng lại ánh sáng cho hợp |
| `cho mưa xuống` | thêm mưa, đường ướt, phản chiếu |

---

# PHẦN 1. DÀNH CHO CLAUDE: CÁCH LÀM

Bạn là người làm hình ảnh cho game. Người dùng không rành kỹ thuật. Họ gõ `nhìn như thật` nghĩa là: **tự làm hết, đừng hỏi thuật ngữ, đừng bắt họ chọn.** Chỉ hỏi khi không có game nào trong thư mục, hoặc khi sắp phải xoá thứ của họ.

Mục tiêu: một người lướt qua ảnh chụp màn hình phải khựng lại vì tưởng ảnh chụp hoặc game AAA. Không phải "đẹp hơn trước một chút".

## Bước 1. Coi game
1. Tìm cách chạy game (đọc README, package.json, index.html). Chạy lên. Đọc hết code vẽ hình trước khi sửa. README cấm đổi gì thì ghi ra trước, để khỏi lỡ tay.
2. Chụp màn hình bằng công cụ nào có sẵn (trình duyệt tích hợp, Playwright, Puppeteer, Chrome headless). Chụp **đúng góc người chơi hay thấy**, thêm một góc cận nhân vật hoặc xe chính, một góc xa. Lưu vào `nhu-that/truoc-1`, `truoc-2`... (.png hay .jpg đều được)
3. Ghi lại vị trí camera của từng góc để lần sau chụp y chang. So sánh hai góc khác nhau là tự lừa mình.
4. Đo số khung hình mỗi giây lúc đầu: vẽ 200 khung liên tục, đọc lại một điểm ảnh sau mỗi khung để ép card đồ hoạ làm xong, lấy số giữa. Lần sau đo y chang.
5. Nếu thư mục có sẵn model, ảnh, âm thanh mà game chưa dùng tới thì coi luôn: đó thường là đường tắt lớn nhất.

Không chụp được màn hình thì nói thẳng với người dùng và nhờ họ gửi ảnh chụp. Đừng đoán là đẹp.

## Bước 2. Bắt bệnh
Nhìn ảnh, viết ra 10 thứ làm nó lộ là đồ giả, xếp từ nặng tới nhẹ. Hỏi theo thứ tự này:
- Ánh sáng tới từ đâu? Chỗ sáng nhất và tối nhất có cách xa nhau không?
- Vật có đứng trên đất không, hay đang trôi?
- Thứ người chơi nhìn nhiều nhất (xe, tay, nhân vật, mặt đường) đã đủ chi tiết khi đứng gần chưa?
- Có mảng nào phẳng lì, một màu, hoặc lặp lại thấy rõ không?
- Đường chân trời có gì không, hay hết thế giới ở đó?

Chọn **một khoảnh khắc** cho cả game: giờ nào, thời tiết gì, đèn nào là chính. Ví dụ "sáu giờ chiều, vừa tạnh mưa, nắng thấp bên trái". Mọi quyết định sau đó phải theo khoảnh khắc này. Nếu README đã nói bối cảnh thì theo README.

## Bước 3. Chọn prompt
Chọn 20 tới 40 prompt trong Phần 2, không tính nhóm M. Luôn có đủ bộ **bắt buộc: 1, 2, 4, 6, 11, 12, 21, 31, 32, 71, 72, 74, 91, 96**. Còn lại chọn theo thể loại:

| Game | Ưu tiên |
| --- | --- |
| Đua xe, lái xe | 3, 13, 22, 23, 24, 26, 61 tới 67, 73, 75, 81, 82 |
| Kinh dị, đi trong nhà | 5, 7, 8, 15, 16, 18, 27, 28, 36, 57, 58, 76, 77 |
| Sông nước, thuyền, câu cá | 3, 9, 41 tới 45, 48, 50, 53, 78, 84 |
| Bắn súng, zombie, hành động | 5, 8, 17, 28, 47, 51 tới 56, 68, 69, 70, 83 |
| Nấu ăn, bán hàng, mô phỏng | 7, 14, 17, 19, 20, 37, 38, 69, 79 |
| Phiêu lưu, thế giới mở | 3, 9, 25, 29, 33, 34, 46, 47, 48, 49, 85 |
| Nhìn từ trên xuống, xây dựng | 3, 10, 25, 33, 46, 79, 86, 92 |
| Bối cảnh Việt Nam | thêm 87 tới 90 |

Ghi kế hoạch vào `nhu-that/ke-hoach.md`: khoảnh khắc đã chọn, số prompt, mỗi cái một dòng vì sao.

## Bước 4. Làm
Làm theo thứ tự này, vì cái sau dựa vào cái trước: **ánh sáng và màu, hình khối, vật liệu, cảnh xung quanh, hiệu ứng, ống kính, chuyển động.** Sau mỗi nhóm: chạy lại, chụp lại đúng góc cũ, **mở ảnh ra nhìn**, sửa rồi mới đi tiếp.

Dồn khoảng một nửa công sức vào thứ người chơi nhìn nhiều nhất.

## Bước 5. Tự soi, ít nhất ba vòng
Mỗi vòng: chụp đủ các góc, xoay camera đủ bốn hướng, phóng to từng phần tư ảnh, đi hết bảng soi lỗi ở nhóm M (96 tới 100), viết ra 5 lỗi nặng nhất, sửa, chụp lại. Nhìn ảnh như một người khó tính lần đầu thấy nó, không phải như người vừa làm ra nó. Vòng nào còn thấy khối hộp trơn, bóng lơ lửng hay ảnh cháy trắng thì chưa được dừng.

## Bước 6. Giao
Chụp `nhu-that/sau-1`... cùng góc với ảnh trước. Báo người dùng bằng lời thường, ngắn: đã đổi gì, tốc độ trước và sau, còn chỗ nào chưa ưng, nguồn các đồ tải về. Không khoe thứ chưa kiểm tra.

## Luật
- **Không đổi cách chơi.** Phím bấm, điểm, tốc độ, va chạm, đường đi giữ nguyên. Tên hàm và biến mà chỗ khác đang gọi cũng giữ nguyên.
- Chép bản gốc vào `nhu-that/ban-goc/` trước khi sửa.
- Đồ tải về: chỉ lấy loại CC0 (Poly Haven, ambientCG, Kenney, Quaternius). Tải hẳn vào thư mục game, ghi nguồn vào `nhu-that/nguon.md`. Loại phải ghi tên tác giả thì ghi. Không dùng logo hay nhân vật có bản quyền. Model có chữ hoặc biểu tượng hãng thì gỡ ra.
- Không tải được thì tự vẽ bằng code. Thiếu mạng không phải lý do để dừng.
- Mốc tốc độ: 60 khung hình mỗi giây trên máy tính thường, không dưới 30. Máy yếu thì phải có nút giảm chất lượng.
- Không để lỗi đỏ trong console.
- Phần dưới viết theo three.js vì đó là thứ Claude hay dùng nhất. Engine khác thì giữ ý, đổi tên hàm.

---

# PHẦN 2. 100 PROMPT

Mỗi prompt đứng riêng được. Người dùng có thể chép một cái và gửi thẳng.

## A. Ánh sáng (1 tới 10)

**1. Một nguồn sáng chính.** Chọn một nguồn sáng mạnh nhất cho cảnh: mặt trời thấp 5 tới 25 độ, trăng, hoặc một ngọn đèn. Nó mạnh hơn phần sáng còn lại ít nhất 4 lần. Chiếu chéo từ bên hông hoặc ngược sáng, đừng chiếu từ sau lưng camera vì sẽ phẳng. Bỏ hết đèn thêm vào chỉ để "cho sáng". Dùng trời HDRI rồi thì tắt đốm phản chiếu của đèn này trên mặt đất, không thì thấy hai mặt trời.

**2. Màu như phim, không cháy.** Tính sáng trong không gian tuyến tính, bật tone mapping AgX hoặc ACES, xuất sRGB. Texture màu đánh dấu sRGB, texture normal, roughness, metalness thì không. Chỉnh phơi sáng sao cho bầu trời còn thấy mây, bóng tối còn thấy hình. Dưới 1% số điểm ảnh được trắng tinh.

**3. Bầu trời thật.** Thay nền một màu bằng ảnh trời HDRI (Poly Haven, 2K cho phản chiếu, 4K hoặc 8K cho nền) hoặc trời tính bằng code có tán xạ và mây nhiều lớp. Dùng chính bầu trời đó làm ánh sáng môi trường (PMREM). Xoay trời cho mặt trời trong ảnh trùng hướng đèn chính. Hai hướng lệch nhau là lộ ngay.

**4. Bóng đổ dính chân.** Bật bóng đổ cho đèn chính, bản đồ bóng 2048 trở lên, khung bóng ôm sát vùng người chơi thấy và đi theo camera theo từng bước điểm ảnh để không bị rung. Chỉnh bias và normalBias đến khi hết sọc mà bóng vẫn chạm sát chân vật. Bóng mềm dần khi xa vật. Đất ướt thì thêm bóng tiếp xúc dưới gầm, làm tối cả phần phản chiếu, nếu không xe nhìn như đang bay.

**5. Đèn có hình dạng.** Đèn đường, đèn pin, đèn trần phải có vùng sáng rõ, viền mềm, tắt dần theo bình phương khoảng cách. Mỗi bóng đèn thấy được trong cảnh phải thật sự rọi ra xung quanh, và mỗi vùng sáng phải có bóng đèn gây ra nó.

**6. Khe hở phải tối.** Thêm ambient occlusion (GTAO hoặc SAO, bán kính 0,3 tới 0,6 mét) để gầm xe, chân tường, kẽ đồ vật tối lại. Chỉ làm tối phần ánh sáng môi trường, đừng làm bẩn chỗ đang có nắng. Nhìn riêng lớp này: phải thấy viền tối mỏng, không phải quầng đen. Có sọc ngang dọc là do lấy mẫu lệch, phải lấy đúng tâm điểm ảnh.

**7. Ánh sáng dội.** Tường đỏ phải hắt chút đỏ xuống nền. Nướng sẵn lightmap hoặc rải điểm đo (light probe) rồi đọc lại lúc chạy. Cách rẻ: thêm đèn hắt yếu, màu lấy từ mặt đang được rọi mạnh nhất, đặt ngay mặt đó, không đổ bóng.

**8. Nhiệt độ màu đối nhau.** Nguồn chính ấm thì vùng bóng mát hơi lạnh, hoặc ngược lại. Nắng chiều khoảng 3500K, bóng râm 8000K, đèn vàng 2700K, đèn huỳnh quang 4500K hơi xanh lá. Cả cảnh chỉ giữ hai tông chính và một màu nhấn.

**9. Không khí có chiều sâu.** Càng xa càng nhạt, càng ngả theo màu trời. Sương đặc dần theo khoảng cách và mỏng dần theo độ cao, phía mặt trời sáng hơn phía đối diện. Lớp núi, nhà, hàng cây sau cùng phải gần tan vào trời.

**10. Tia nắng có lý do.** Chỉ làm tia sáng xuyên không khí khi có thứ chắn: tán lá, khung cửa, song sắt, khe nhà. Tính theo bản đồ bóng của đèn chính, 24 tới 48 bước, lệch bước bằng nhiễu xanh rồi làm mịn. Nhẹ thôi: nhìn thấy là đủ.

## B. Vật liệu (11 tới 20)

**11. Bỏ hết màu phẳng.** Mỗi bề mặt lớn cần đủ bộ: màu, normal, roughness, và ambient occlusion nếu có. Lấy từ Poly Haven hoặc ambientCG bản 2K, hoặc vẽ bằng nhiễu trong shader. Tỉ lệ ngoài đời: viên gạch dài 20 cm thì trong game cũng 20 cm.

**12. Độ nhám loang lổ.** Đây là thứ rẻ nhất mà đổi nhiều nhất. Không bề mặt nào nhám đều. Trộn hai lớp nhiễu lớn và nhỏ vào roughness, lệch khoảng 0,15 tới 0,25. Chỗ hay chạm tay thì bóng hơn, chỗ đọng bụi thì nhám hơn.

**13. Sơn có lớp phủ.** Xe, đồ gỗ sơn, đồ nhựa cao cấp dùng MeshPhysicalMaterial với clearcoat 1, clearcoatRoughness 0,03 tới 0,08. Lớp dưới nhám 0,35 tới 0,5. Thêm gợn da cam rất nhẹ và bụi mịn ở mép dưới.

**14. Kim loại phải có cái để soi.** Metalness chỉ là 0 hoặc 1. Kim loại đen thui là do thiếu ảnh môi trường, không phải do màu. Thêm vết xước theo hướng gia công, mép mòn sáng hơn, chỗ lõm có gỉ hoặc dầu.

**15. Tường cũ có tuổi.** Tường vôi cần ba lớp: vữa, sơn, vết ố. Sơn bong ở mép và chỗ ẩm, vệt nước chảy dọc từ dưới cửa sổ và ống nước, chân tường bẩn 30 cm. Dùng mặt nạ nhiễu để trộn, ranh giới sơn bong phải có độ dày qua normal.

**16. Gỗ có vân, có hướng.** Vân chạy dọc theo chiều dài tấm gỗ, đầu tấm thấy vòng. Mỗi tấm lệch màu và lệch vân một chút. Khe giữa hai tấm tối và có bụi.

**17. Thứ mỏng thì sáng xuyên.** Lá cây, vải mỏng, giấy, tai người, trái cây: ngược sáng phải ửng lên. Cộng thêm phần sáng đi xuyên theo hướng đèn với màu ấm hơn màu bề mặt. Với da và đồ ăn, làm mềm ranh giới sáng tối và ngả đỏ ở ranh giới đó.

**18. Kính ra kính.** Kính nhìn thẳng thì trong, nhìn nghiêng thì soi (Fresnel). Màu gần đen hoặc hơi xanh, roughness 0,02 tới 0,1, có bụi và vệt lau. Đằng sau kính phải có gì đó: rèm, ghế, đèn. Kính đen kịt là lộ.

**19. Vải có nếp, có sợi.** Nếp gấp lớn nằm trong hình khối, sợi dệt nằm trong normal lặp nhỏ 1 tới 2 mm. Dùng sheen cho nhung, nỉ, cotton. Mép vải có đường may.

**20. Đồ ướt khác đồ khô.** Ướt thì màu đậm hơn khoảng 30%, nhám giảm còn 0,05 tới 0,2, normal bớt gồ. Nước đọng ở chỗ thấp trước. Áp dụng cho cả tường, áo, thân cây khi trời mưa, đừng chỉ ướt mỗi mặt đường.

## C. Mặt đất và nhà cửa (21 tới 30)

**21. Mặt đất chiếm nửa màn hình.** Làm nó kỹ nhất nhì cảnh. Ba cỡ chi tiết chồng nhau: mảng loang vài mét, vết nứt và miếng vá cỡ gang tay, hạt sạn vài milimét. Thấy ô lặp lại thì trộn hai tỉ lệ khác nhau, xoay ngẫu nhiên từng ô (stochastic tiling).

**22. Đường có lịch sử.** Nhựa đường có miếng vá đậm màu hơn, vết nứt chân chim, vệt lốp chạy theo làn, dầu loang giữa làn, vạch sơn mòn và lem mép. Mép đường có cát, lá, rác nhỏ.

**23. Vũng nước theo chỗ trũng.** Vẽ một bản đồ cao thấp cho mặt đường, nước dâng tới đâu thì phẳng và bóng tới đó. Rìa vũng có vành ẩm rộng 10 tới 30 cm, tối màu mà chưa bóng hẳn. Không vẽ vũng tròn đều.

**24. Phản chiếu dưới đất.** Đường ướt, sàn gạch, mặt nước cần soi được cảnh. Mặt phẳng thì vẽ cảnh lật gương một lần nữa với nửa độ phân giải, làm nhoè theo độ nhám và nhoè dài theo chiều dọc. Mặt lồi lõm thì dùng SSR, chỗ thiếu lấy từ ảnh môi trường.

**25. Đất không phẳng.** Thêm gò, lún, dốc nhẹ, rãnh nước. Đường nối giữa đất và vật (gốc cây, chân tường, tảng đá) phải trộn vào nhau: đất đùn lên, cỏ mọc ở chân, không cắt thẳng một đường.

**26. Vỉa hè và lề.** Bo vỉa có độ dày và góc mòn, gạch lát lệch nhau vài milimét, có nắp cống, gốc cây, cột, bậc tam cấp. Đường mà không có lề thì nhìn như sa bàn.

**27. Sàn nhà có dấu chân.** Lối đi mòn và bóng hơn, góc phòng bụi hơn. Giấy rơi, mảnh vữa, vệt kéo đồ. Sàn gạch: mỗi viên lệch độ nhám một chút, ron tối và lõm.

**28. Nhà có bề dày.** Tường dày 10 tới 20 cm ở khung cửa. Có khung, bậu, chỉ tường, ống nước, dây điện, công tắc, ổ khoá. Góc tường vát nhẹ vài milimét để bắt sáng.

**29. Đằng xa phải có gì.** Lấp đường chân trời bằng ba lớp: gần, giữa, xa. Lớp xa chỉ cần hình bóng: dãy nhà, núi, hàng cây, cột điện, cần cẩu. Đêm thì có cửa sổ sáng đèn, không cái nào giống cái nào.

**30. Cửa sổ có đời sống.** Bên trong cửa sổ vẽ phòng giả bằng interior mapping hoặc ảnh trong nhà, mỗi phòng một màu đèn, có phòng tối, có rèm kéo nửa. Đừng để 100 cửa sổ sáng y như nhau.

## D. Hình khối và đồ vật (31 tới 40)

**31. Không còn cạnh sắc.** Ngoài đời không có góc nào nhọn tuyệt đối. Bo hoặc vát mọi cạnh nhìn thấy được, từ 2 mm cho đồ nhỏ tới 3 cm cho bê tông. Cạnh vát sẽ bắt một đường sáng mảnh, đó là thứ mắt người đọc ra "thật".

**32. Dùng model có sẵn trước.** Nếu thư mục có file .glb, .gltf, .fbx, .obj thì thay khối hộp bằng model đó, đúng kích thước mét, đúng hướng, chạm đất. Kiểm tra vật liệu sau khi nạp: kính phải trong, đèn phải phát sáng, sơn phải có lớp phủ. Có ảnh kèm ảnh độ sâu thì dựng nổi lên được: khử nghiêng, làm mượt, nổi tối đa 0,6 mét.

**33. Không cái nào giống cái nào.** Đồ lặp lại (cây, nhà, thùng, đá, người) thì mỗi cái xoay, phóng 0,85 tới 1,2 lần, lệch màu 5 tới 10%, có 3 tới 5 kiểu khác nhau. Xếp theo cụm và khoảng trống, đừng rải đều.

**34. Kích thước ngoài đời.** Rà lại từng thứ bằng mét: cửa cao 2,1, người 1,55 tới 1,8, xe con dài 4,3 tới 4,8, làn đường rộng 3 tới 3,5, trần nhà 2,7, bậc thang 0,17. Sai tỉ lệ thì vật liệu đẹp mấy cũng thành đồ chơi.

**35. Ba tầng chi tiết.** Nhìn xa thấy dáng, lại gần thấy bộ phận, sát mắt thấy bề mặt. Đếm trên vật chính: phải có ít nhất 3 bộ phận lớn, 10 chi tiết vừa, và rất nhiều chi tiết nhỏ ở chỗ hợp lý như bản lề, ốc, mối nối, tem dán.

**36. Đồ đạc kể chuyện.** Mỗi căn phòng hoặc góc phố có một dấu vết ai đó vừa ở đây: ghế đẩy lệch, ly nước, dép, báo cũ, bảng thông báo có giấy dán chồng. Đặt lệch, đừng thẳng hàng.

**37. Bàn tay chạm vào đâu.** Tay nắm cửa, nút bấm, mép bàn, vô lăng: chỗ hay chạm thì bóng và nhạt màu hơn. Mép và góc mòn, chỗ khuất thì bẩn. Tính từ độ cong bề mặt.

**38. Đồ ăn phải thèm.** Bề mặt có mỡ bóng loang, nước dùng trong và có váng, rau có gân và sáng xuyên, khói bốc chậm và cuộn. Ánh sáng đi từ phía sau chéo tới. Màu ấm nhưng đừng cam hết.

**39. Dây và ống.** Dây điện, dây phơi, ống nước là thứ rẻ mà làm cảnh thật hẳn. Dây võng theo hình dây xích, không thẳng. Bó nhiều sợi, mỗi sợi võng khác nhau.

**40. Đồ có trọng lượng.** Vật nặng làm lún đất, đè bẹp cỏ, kéo võng dây. Bao tải bè ra ở đáy, lốp xe phình chỗ chạm đường, đệm lún. Không gì đứng trên đất mà đất không biết.

## E. Nước, cây, thời tiết (41 tới 50)

**41. Mặt nước có nhiều cỡ sóng.** Cộng 4 tới 8 sóng Gerstner khác hướng, khác bước sóng cho hình khối, thêm 2 lớp normal trôi ngược nhau cho gợn nhỏ. Càng xa càng bớt gợn để khỏi lấm tấm. Sông lặng thì sóng cao vài centimét thôi.

**42. Nước soi và nước trong.** Nhìn nghiêng thì soi trời, nhìn xuống thì thấy đáy (Fresnel, F0 0,02). Phản chiếu cảnh thật bằng mặt phẳng lật gương, méo theo normal của sóng. Dưới nước, màu đậm dần theo độ sâu. Nước sông có phù sa: nâu xanh, đục sau khoảng nửa mét.

**43. Mép nước không phải đường cắt.** Chỗ nước chạm bờ, chạm thuyền, chạm cọc phải mềm dần theo độ sâu, có vệt bọt mảnh và vành ướt sẫm màu cao 5 tới 15 cm phía trên.

**44. Đi tới đâu nước động tới đó.** Thuyền có sóng mũi, vệt đuôi chữ V và mảng bọt tan dần trong 3 tới 6 giây. Mái chèo để lại vòng xoáy. Vẽ dấu vết vào một texture đi theo người chơi rồi cộng vào sóng.

**45. Mặt trời trên nước.** Vệt sáng lấp lánh kéo dài về phía mặt trời, vỡ ra thành đốm theo từng gợn. Lấy từ phần phản chiếu gương của đèn chính với độ nhám rất thấp, cho đốm mạnh nhất vượt ngưỡng để bloom bắt được.

**46. Cỏ và cây bụi có gió.** Cỏ là hàng nghìn lá riêng (instancing), cong, gốc đậm ngọn nhạt, mọc thành đám. Gió là sóng chạy qua cả cánh đồng, không phải từng cây lắc riêng. Chỗ người đi thì cỏ rạp.

**47. Cây có tán, có lỗ hổng.** Lá là thẻ có độ trong suốt cắt theo hình lá thật, pháp tuyến hướng ra từ tâm tán để tán tròn khối. Phải thấy trời qua kẽ lá và nắng xuyên lá. Thân có vỏ, rễ bám đất. Bỏ hết cây hình nón và hình cầu.

**48. Mây và sương di chuyển.** Mây trôi rất chậm, sương bò sát mặt đất hoặc mặt nước, dày mỏng từng mảng. Dùng tấm hạt lớn, mờ, mềm mép ở chỗ chạm vật (soft particles), 30 tới 80 tấm là đủ.

**49. Mưa có đủ bốn phần.** Vệt mưa kéo dài theo tốc độ camera, chấm bắn trên mặt đất, vòng gợn trong vũng, và mọi thứ ướt đi theo prompt 20. Thiếu một trong bốn thì chỉ là mấy vạch trắng.

**50. Gió chung cho cả cảnh.** Một biến gió duy nhất điều khiển cỏ, lá, cờ, dây, khói, mưa, quần áo, gợn nước. Có lúc mạnh lúc lặng theo nhiễu chậm. Mọi thứ cùng hướng thì cảnh tự nhiên thành một nơi có thật.

## F. Người và sinh vật (51 tới 60)

**51. Tỉ lệ cơ thể.** Người cao 7 tới 7,5 đầu, tay buông tới giữa đùi, vai rộng khoảng 2 đầu. Bỏ người que và người hộp. Có model CC0 thì dùng (Quaternius, Mixamo nếu người dùng có), không thì dựng bằng khối bo tròn nối liền, có áo quần che khớp.

**52. Quần áo che chỗ khó.** Áo khoác, nón, ba lô, khăn, váy dài che được khớp và mặt. Vải có nếp ở khuỷu, gối, eo. Mép áo có độ dày. Chọn cách ăn mặc hợp bối cảnh.

**53. Nhân vật thấy từ sau lưng.** Nếu camera đi sau, dồn chi tiết vào gáy, vai, lưng, nón, ba lô: đường may, dây đeo, chỗ mồ hôi, mép nón sờn. Mặt làm sau.

**54. Đứng cũng phải thở.** Ngực lên xuống 0,25 lần mỗi giây, trọng tâm đổi chân, đầu và mắt lia theo thứ gần nhất. Không ai đứng im tuyệt đối, và không hai người nào cùng nhịp.

**55. Bước chân ăn đất.** Khoá bàn chân vào đất khi chạm (IK hoặc chỉnh tốc độ khớp với bước). Hông nhấp nhô, vai xoay ngược hông, tay đánh lệch nhịp nhẹ. Trượt chân là lỗi lộ nhất của nhân vật.

**56. Đám đông có tính cách.** Mỗi người một chiều cao, dáng đứng, màu áo, việc đang làm. Đứng thành nhóm 2 tới 4, có người quay lưng, có người ngồi. Màu áo lấy trong một bảng 6 tới 8 màu cho hợp cảnh.

**57. Đáng sợ là thấy không rõ.** Quái vật, bóng ma nên ngược sáng, chỉ thấy viền và dáng, tay hơi dài hơn bình thường, đứng quá im. Cho sương hoặc bóng che mất một phần. Đừng rọi đèn thẳng vào mặt nó. Game có đèn pin thì cho vệt đèn rơi xuống sàn trước chân nó.

**58. Mắt và da.** Mắt có lớp bóng riêng và đốm sáng của đèn chính. Da dùng roughness 0,35 tới 0,55 loang theo vùng, mũi trán bóng hơn má, ranh giới bóng ngả đỏ. Không để da nhựa.

**59. Tóc và lông.** Tóc là nhiều lớp dải mỏng có độ trong ở ngọn, bóng theo sợi (anisotropy), không phải cái nón cứng úp lên đầu. Nhìn xa thì chỉ cần viền tóc tơi ra.

**60. Con vật nhỏ làm cảnh sống.** Chim bay thành đàn xa xa, chó nằm vỉa hè, thiêu thân quanh đèn, cá quẫy. Một hai thứ là đủ, chuyển động chậm, không lặp thấy rõ.

## G. Xe và máy móc (61 tới 67)

**61. Xe đúng dáng xe.** Thân có đường gân và mặt cong, kính nghiêng, hốc bánh có vòm, khe cửa, gương, tay nắm, biển số. Bánh nằm trong vòm, cách vòm vài centimét. Bánh thò ra như bánh đồ chơi là hỏng.

**62. Đèn xe có ruột.** Đèn có chụp trong, có bóng bên trong, có viền. Đèn hậu phát sáng đỏ đậm chứ không trắng, đỏ hắt xuống đường phía sau. Đèn pha tạo hai vệt sáng có đường cắt trên.

**63. Lốp và mâm.** Lốp đen xám nhám 0,85, có gai, có chữ nổi, hông lốp bẩn. Mâm lõm sâu, thấy đĩa phanh và cùm phanh. Khi quay nhanh, nan hoa nhoè theo vòng.

**64. Thân xe soi phố.** Sơn phải thấy bảng hiệu, đèn, trời chạy qua. Vẽ cube camera nhỏ 256 đi theo xe, cập nhật mỗi khung một hoặc hai mặt. Phản chiếu đứng yên khi xe chạy là lộ ngay.

**65. Xe có lò xo.** Đạp ga thì đuôi chúi, phanh thì mũi chúi, vào cua thì thân nghiêng ra ngoài 2 tới 4 độ, qua ổ gà thì từng bánh nhún riêng. Chỉ thêm vào phần hình, không đổi cách lái.

**66. Bánh làm bẩn đường.** Trượt thì để vệt đen và khói tại đúng điểm chạm. Đường ướt thì hất màn nước phía sau, bụi thì cuốn bụi. Nhiều ít theo tốc độ và độ trượt.

**67. Nhanh là do thứ lướt qua.** Đừng tăng số trên đồng hồ. Hạ camera, kéo cột, rào, biển, cành cây sát đường, cho thứ gì đó lướt qua trên đầu. Nhoè nền theo chuyển động, giữ xe nét.

## H. Khói, lửa, hạt (68 tới 70)

**68. Khói có khối.** Mỗi hạt khói lớn dần, chậm dần, quay nhẹ, mờ đi, mép mềm khi chạm đất. Khói ăn màu đèn: phía có nắng sáng, phía kia tối. Dùng ảnh khói nhiều khung hoặc nhiễu cuộn, đừng dùng hình tròn trắng mờ.

**69. Lửa và tia sáng.** Lửa sáng hơn mọi thứ xung quanh nên phải rọi ra ngoài: gắn đèn điểm nhấp nháy theo nhiễu. Lõi vàng trắng, mép cam đỏ, trên cùng là khói. Tia lửa có trọng lực, nảy, để lại vệt.

**70. Bụi trong không khí.** 100 tới 300 hạt bụi nhỏ trôi chậm, chỉ hiện khi nằm trong luồng sáng. Trong nhà, dưới nước, đường đất đều dùng được. Nhỏ và thưa, thấy thoáng qua thôi.

## I. Ống kính và màu (71 tới 80)

**71. Chọn ống kính.** Góc nhìn dọc 35 tới 50 độ cho cảnh đẹp, 55 tới 70 cho lái xe và góc nhìn thứ nhất. Rộng hơn nữa thì mép ảnh méo và lộ là game. Đặt camera ở độ cao một người có thể đứng cầm máy.

**72. Khử răng cưa cho sạch.** Dùng TAA có kẹp lịch sử, hoặc SMAA kèm vẽ lớn hơn 1,25 tới 1,5 lần rồi thu nhỏ. Dây điện, hàng rào, cạnh mái không được bò như kiến. Ảnh đứng yên phải sạch, ảnh động không được kéo bóng ma. Trong three.js, cách gọn là vẽ vào render target HalfFloat có `samples: 4`, lớn hơn 1,25 lần.

**73. Nhoè chuyển động đúng chỗ.** Nhoè theo vận tốc từng điểm ảnh, màn trập khoảng nửa khung hình. Vật mà camera đi theo thì nét, nền thì nhoè. Trời tối đèn nhiều thì màn trập ngắn lại, khoảng 1/100 giây, kẻo đèn kéo thành vệt. Có nút tắt.

**74. Loá sáng nhẹ.** Bloom chỉ bắt thứ thật sự sáng (ngưỡng trên 1 trong không gian tuyến tính), rộng, yếu, cường độ 0,04 tới 0,15. Cả màn hình mờ như có sương là quá tay: 1% điểm tối nhất trong ảnh phải dưới 35 trên thang 255.

**75. Mờ hậu cảnh vừa phải.** Lấy nét vào vật chính, nền xa mờ nhẹ, tiền cảnh sát ống kính mờ nhiều. Đốm sáng ngoài nét ra hình tròn rõ. Lúc chơi thì nhẹ, lúc dừng hoặc xem lại thì mạnh hơn.

**76. Tối viền và nhiễu hạt.** Tối bốn góc 10 tới 20%, hạt phim rất mịn, rõ hơn ở vùng tối. Lệch màu mép ống kính tối đa một điểm ảnh. Người xem không được nhận ra mấy thứ này, chỉ thấy "giống quay phim".

**77. Đen không phải số 0.** Vùng tối nâng nhẹ và ngả một màu, thường xanh mòng két hoặc tím. Vẫn phải thấy hình trong bóng tối. Vùng sáng ngả ấm. Tạo bảng màu (LUT) rồi áp cuối cùng.

**78. Tiền cảnh đóng khung.** Có thứ gì đó gần ống kính ở mép ảnh: cành lá, mũi thuyền, khung cửa, lan can. Nó cho mắt biết cảnh sâu bao nhiêu.

**79. Nhìn từ trên thì nghiêng.** Game nhìn từ trên xuống: nghiêng camera 35 tới 50 độ, dùng ống kính dài (20 tới 30 độ), nắng chiếu chéo để bóng kể ra hình khối. Mờ nhẹ mép trên và dưới.

**80. Giao diện lùi lại.** Chữ và nút gọn, cùng một font, một màu nhấn, nằm sát mép, có nền mờ nhẹ. Bỏ chữ mặc định của trình duyệt, bỏ dòng fps, bỏ khung viền đậm. Hình đẹp mà giao diện cũ thì vẫn thành game cũ.

## J. Chuyển động (81 tới 86)

**81. Camera có khối lượng.** Camera bám theo bằng lò xo có giảm xóc, chậm hơn nhân vật một chút. Không giật, không khoá cứng. Rung chỉ khi có va chạm, dưới 0,3 giây, và phải theo nhiễu mượt chứ không ngẫu nhiên từng khung. Camera cũ đang chạy tốt hoặc README bảo giữ thì để nguyên.

**82. Mọi thứ tăng tốc rồi mới chạy.** Không gì bắt đầu hay dừng ngay lập tức. Vật nặng khởi động chậm, dừng có trớn, có lắc lại. Rà mọi chỗ đang gán thẳng vị trí và cho nó đi qua lò xo hoặc đường cong mượt.

**83. Va chạm có hậu quả.** Đụng thì có mảnh vỡ, bụi, dấu lõm, tiếng, và vật kia phản ứng theo khối lượng. Vật vỡ thành 8 tới 20 mảnh không đều, rơi, nảy một hai lần rồi nằm yên.

**84. Vật nổi thì bập bềnh.** Thuyền, phao, lục bình lên xuống theo đúng mặt sóng tại chỗ nó nằm, nghiêng theo độ dốc sóng, nhịp chậm theo kích thước: thuyền lớn 3 tới 5 giây một nhịp.

**85. Hậu cảnh vẫn sống.** Khi người chơi đứng yên, ít nhất 5 thứ vẫn động: mây, lá, khói bếp, cờ, người qua lại, đèn chớp. Chậm và khác nhịp.

**86. Chuyển cảnh có nghĩa.** Mở màn bằng một cú máy chậm vài giây cho thấy chỗ này là đâu, rồi trả camera cho người chơi. Bấm phím là bỏ qua được.

## K. Nét Việt Nam (87 tới 90)

**87. Phố Việt Nam.** Nhà ống mặt tiền 4 mét, cao thấp lệch nhau, ban công có hoa và dàn lạnh, cửa cuốn, bảng hiệu dọc chồng nhau, mái tôn, bồn nước trên nóc. Dây điện chằng chịt giữa hai bên đường. Chữ trên bảng hiệu phải đúng chính tả và đủ dấu, đừng dùng tên thương hiệu thật.

**88. Vỉa hè Việt Nam.** Xe máy dựng nghiêng thành hàng, ghế nhựa thấp, xe đẩy có dù, bếp than có khói, chậu cây, bàn thờ nhỏ có nhang đỏ. Ghế nhựa đỏ xanh là màu nhấn có sẵn.

**89. Sông nước miền Tây.** Ghe gỗ có mắt vẽ ở mũi, mui lá, cây bẹo treo trái cây, lục bình trôi, dừa nước hai bờ, nhà sàn cọc gỗ. Sáng sớm có sương, nước nâu phù sa, trời hồng cam.

**90. Nhà cũ Việt Nam.** Gạch bông, tường vôi vàng hoặc xanh ngọc ngang ngực, cửa sắt kéo, cầu thang đá mài, bóng đèn huỳnh quang chớp, quạt trần, lịch bloc, ổ điện nổi. Ẩm mốc ở góc trần.

## L. Nhẹ máy (91 tới 95)

**91. Đo rồi mới tối ưu.** Đo thời gian mỗi khung, tính cả lúc chờ card đồ hoạ vẽ xong, và số lần vẽ (`renderer.info`). Tìm đúng thứ nặng nhất: tắt từng lớp một và đo lại. Báo số trước và sau.

**92. Gộp thứ giống nhau.** Đồ lặp lại dùng InstancedMesh, đồ đứng yên cùng vật liệu thì gộp hình. Mục tiêu dưới 300 lần vẽ và dưới 10 triệu tam giác mỗi khung, tính cả bóng đổ và phần soi gương. Xa thì dùng bản ít tam giác hoặc tấm ảnh.

**93. Nửa độ phân giải là đủ.** AO, tia sáng, phản chiếu, mờ hậu cảnh vẽ ở nửa kích thước rồi phóng lên có giữ cạnh. Bóng đổ của vật đứng yên chỉ vẽ lại khi đèn đổi.

**94. Tự hạ theo máy.** Đo 60 khung đầu. Dưới 45 khung hình mỗi giây thì giảm độ phân giải vẽ trước (tối thiểu 0,7), rồi giảm bóng, rồi tắt phản chiếu. Ba mức Đẹp, Vừa, Nhẹ có nút chọn.

**95. Tải nhanh.** Ảnh dùng WebP hoặc KTX2, model nén Meshopt hoặc Draco. Hiện màn hình chờ có thanh chạy thật. Chưa nạp xong thì không để người chơi thấy khối xám.

## M. Tự soi lỗi (96 tới 100)

**96. Soi chỗ chạm.** Chụp cận mọi chỗ vật đứng trên đất: chân người, lốp xe, chân bàn, gốc cây, thuyền trên nước. Có khe hở, có trôi, có lún quá, có bóng tách khỏi chân thì sửa.

**97. Soi đồ thiếu.** Tìm mảng tím hồng, đen kịt, trắng cháy, trong suốt sai, mặt bị lật, chữ lỗi dấu, vật bay lơ lửng, vật xuyên nhau. Đồ nào làm bằng cách lật gương thì phải đảo lại mặt, không thì thấy ruột bên trong. Mở console, sửa hết lỗi đỏ và cảnh báo thiếu file.

**98. Soi chuyển động.** Chụp 8 khung cách nhau 0,1 giây rồi xếp cạnh nhau. Tìm chớp nháy, rung bóng, bóng ma, vật nhảy chỗ, chân trượt, texture bò.

**99. Soi bằng mắt lé.** Thu ảnh nhỏ còn 200 điểm ảnh rồi đổi sang đen trắng. Vật chính phải nổi lên ngay. Không nổi thì sửa sáng tối trước, đừng thêm chi tiết.

**100. Soi cạnh ảnh thật.** Tìm hoặc nhớ lại một tấm ảnh chụp ngoài đời cùng cảnh, cùng giờ. Viết ra 5 điểm khác nhau rõ nhất giữa nó và ảnh của mình. Sửa 5 điểm đó. Làm lại lần nữa.

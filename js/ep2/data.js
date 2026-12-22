// Toàn bộ dữ liệu tĩnh tiếng Việt cho Hồ Sơ 13 — Tập 2: Ga Bạch Liễu.
// Nội dung hội thoại, vật chứng và lời giải đồng bộ 1:1 với docs/GDD_Tap_2.md và docs/Script_Tap_2.md.

export const EP2_INTRO_TAG =
  '[tiếng phanh tàu kéo dài trong sương • chuông sân ga tắt ngang lúc 00:13]';

export const EP2_INTRO_TEXT =
  'Bạch Liễu, đêm 15/11/2026. Chuyến tàu cuối dừng ở sân ga dù không có trong lịch chạy. Cặp hồ sơ từ Nhà Hát Màn Đen dẫn bạn tới đây — nhưng mọi lời khai vẫn phải tự kiểm chứng.';

export const EP2_SCENES = {
  station_platform: {
    id: 'station_platform',
    name: 'Sân ga Bạch Liễu',
    shortName: 'Sân ga',
    subtitle: 'Sân ga sương mù, đồng hồ dừng 00:13 và cột đèn tín hiệu S-2',
    exits: ['waiting_room', 'station_office', 'signal_box', 'echo_car'],
  },
  waiting_room: {
    id: 'waiting_room',
    name: 'Phòng chờ & Quầy vé',
    shortName: 'Quầy vé',
    subtitle: 'Quầy soát vé cũ của ông Tùng, kìm bấm BL-02 và hòm thư tổ lái',
    exits: ['station_platform', 'station_office'],
  },
  station_office: {
    id: 'station_office',
    name: 'Phòng trực ga',
    shortName: 'Phòng trực',
    subtitle: 'Sổ hành khách 2013, tủ hồ sơ của ông Minh và bảng giao chìa gác ghi',
    exits: ['station_platform', 'waiting_room', 'signal_box'],
  },
  signal_box: {
    id: 'signal_box',
    name: 'Trạm gác ghi & Kho lưu phiếu',
    shortName: 'Gác ghi',
    subtitle: 'Dãy cần gạt cơ khí S-2, bảng mạch tín hiệu và hộc thép lưu phiếu 2013',
    exits: ['station_platform', 'station_office'],
  },
  echo_car: {
    id: 'echo_car',
    name: 'Toa tàu cuối (Tiếng vọng 00:13)',
    shortName: 'Toa 00:13',
    subtitle: 'Toa tàu cũ trong sương lạnh trên ray số 2 — chỉ hiện ra trong tiếng vọng 00:13',
    exits: ['station_platform'],
  },
};

export const EP2_SCENE_ORDER = [
  'station_platform',
  'waiting_room',
  'station_office',
  'signal_box',
  'echo_car',
];

export const EP2_CHAPTERS = [
  { id: 1, title: 'Chương 1 — Chuyến tàu ngoài lịch', goal: 'Nói chuyện với Linh ở sân ga, kiểm tra đồng hồ 00:13, lịch chạy và cặp hồ sơ bàn giao.' },
  { id: 2, title: 'Chương 2 — Cuống vé chưa bấm', goal: 'Đối chiếu vé ghế 13 với kìm BL-02 ở Quầy vé, gặp ông Tùng và mở Phòng trực ga.' },
  { id: 3, title: 'Chương 3 — Bàn tay ở cột tín hiệu S-2', goal: 'Thu biên bản tổ lái, găng dính dầu, sổ chìa khóa để đối chất Linh và mở mạch Trạm gác ghi.' },
  { id: 4, title: 'Chương 4 — Toa tàu cuối', goal: 'Đối chất ông Minh về dòng #13 bị xóa, rồi bước vào Toa tàu cuối 00:13 trên ray số 2.' },
  { id: 5, title: 'Chương 5 — Tần số trong sương', goal: 'Dò tần số trên đài không pin, dựng lại dòng thời gian tại ga và chốt bảng suy luận cuối.' },
];

export const EP2_CHARACTERS = {
  investigator: { id: 'investigator', name: 'Điều tra viên', role: 'Người được kho lưu trữ cử đến' },
  linh: { id: 'linh', name: 'Linh', role: 'Nhân viên gác ghi hợp đồng (27 tuổi)' },
  tung: { id: 'tung', name: 'Tùng', role: 'Nhân viên soát vé cũ (54 tuổi)' },
  minh: { id: 'minh', name: 'Minh', role: 'Trưởng ga Bạch Liễu (62 tuổi)' },
  phuc: { id: 'phuc', name: 'Phúc', role: 'Quản lý sân khấu mất tích năm 2013' },
  echo: { id: 'echo', name: 'Tiếng vọng 00:13', role: '[tín hiệu không rõ nguồn]' },
  radio: { id: 'radio', name: 'Tần số FM 91.3', role: '[nhiễu sóng radio]' },
};

// 16 vật chứng theo đúng docs/GDD_Tap_2.md
export const EP2_EVIDENCE = [
  {
    id: 'ev2_phuc_ticket_ref',
    num: 1,
    name: 'Hồ sơ bàn giao & Ảnh vé ghế 13',
    location: 'Cặp hồ sơ — Sân ga',
    category: 'Liên tập',
    text: 'Cặp bàn giao từ Vọng Lâm kèm lời nhắc ngắn của Khoa (cần tự kiểm chứng độc lập). Ảnh chụp rõ mép vé ghế 13 ngày 14/11/2013 còn nguyên vẹn, không có vết bấm lỗ, góc vé có dấu 13 nét gạch.',
    proves: 'Chứng minh mép vé gốc (hiện vẫn nằm ở Phòng 13 nhà hát) không hề bị bấm lỗ — dùng làm dữ kiện đối chiếu tại ga.',
  },
  {
    id: 'ev2_station_clock',
    num: 2,
    name: 'Đồng hồ sân ga 00:13',
    location: 'Mái che — Sân ga',
    category: 'Thời gian',
    text: 'Đồng hồ tròn bám sương treo dưới mái che dừng đúng 00:13. Mặt kính nguyên vẹn, không có dấu vặn kim mới.',
    proves: 'Mốc 00:13 lặp lại giống Nhà Hát Màn Đen; không tự giải thích nguyên nhân chuyến tàu 2026 dừng ngoài lịch.',
  },
  {
    id: 'ev2_timetable',
    num: 3,
    name: 'Bảng lịch chạy chuyến cuối',
    location: 'Sân ga',
    category: 'Hồ sơ',
    text: 'Tuyến Vọng Lâm → Bạch Liễu chỉ có chuyến cuối 23:40 (theo lịch cũ 2013 tới ga 00:13). Lịch hiện hành năm 2026 không có lệnh dừng khách tại Bạch Liễu.',
    proves: 'Xác nhận việc chuyến tàu đêm dừng ở sân ga năm 2026 là ngoài lịch công khai.',
  },
  {
    id: 'ev2_signal_photo',
    num: 4,
    name: 'Ảnh đèn tín hiệu S-2',
    location: 'Cột tín hiệu — Sân ga',
    category: 'Thiết bị 2026',
    text: 'Đèn S-2 bật đỏ dù trời sương tĩnh. Ổ khóa hộp cần cơ khí bên ngoài có vết trầy kim loại còn mới.',
    proves: 'Tín hiệu đỏ năm 2026 mang dấu tác động cơ khí hiện tại, không phải lỗi đèn cũ.',
  },
  {
    id: 'ev2_punch_register',
    num: 5,
    name: 'Mẫu kìm bấm vé BL-02',
    location: 'Quầy vé — Phòng chờ',
    category: 'Soát vé',
    text: 'Chiếc kìm sắt khắc mã BL-02 cắt lỗ tam giác khuyết lệch 2 mm. Mọi vé hợp lệ qua cổng Ga Bạch Liễu đêm 14 rạng sáng 15/11/2013 đều bấm cùng mẫu này.',
    proves: 'Tạo chuẩn vật lý để kiểm tra xem vé ghế 13 của Phúc đã được soát hay chưa.',
  },
  {
    id: 'ev2_driver_report',
    num: 6,
    name: 'Biên bản tổ lái tàu',
    location: 'Hòm thư — Phòng chờ',
    category: 'Thiết bị 2026',
    text: 'Ba đêm 12–14/11/2026, tàu đêm nhận tín hiệu đỏ cơ khí tại cột S-2 đúng 23:54 buộc dừng khẩn 4 phút dù điều độ không ra lệnh.',
    proves: 'Tách rõ nguyên nhân tàu dừng 2026 (23:54, cơ khí) khỏi hiện tượng 00:13.',
  },
  {
    id: 'ev2_shift_sheet',
    num: 7,
    name: 'Bảng phân ca đêm 14 rạng sáng 15/11/2013',
    location: 'Phòng chờ',
    category: 'Nhân chứng',
    text: 'Ghi rõ chuyến cuối năm 2013 vào ga trễ lúc 00:52 ở ray số 1. Ông Tùng trực cổng soát vé, chỉ thu được 12 cuống vé.',
    proves: 'Khóa mốc 00:52 và đối chiếu độc lập với lời khai ban đầu của ông Tùng.',
  },
  {
    id: 'ev2_passenger_ledger',
    num: 8,
    name: 'Sổ hành khách 2013',
    location: 'Bàn — Phòng trực ga',
    category: 'Che giấu 2013',
    text: 'Trang đêm 14 rạng sáng 15/11/2013 có số tổng 13 bị sửa mực đè thành 12. Dòng thứ 13 bị cạo giấy trắng; sát lề còn hằn dấu 13 nét gạch song song.',
    proves: 'Chứng minh sổ hành khách có đúng một người bị xóa — chưa chứng minh người đó là Phúc.',
  },
  {
    id: 'ev2_switch_key_log',
    num: 9,
    name: 'Sổ giao chìa Trạm gác ghi',
    location: 'Bảng chìa — Phòng trực ga',
    category: 'Thiết bị 2026',
    text: 'Chữ ký nhận chìa Trạm gác ghi của Linh xuất hiện đúng 3 đêm 12–14/11/2026, trùng thời điểm cột S-2 bật đỏ lúc 23:54.',
    proves: 'Gắn trực tiếp Linh với quyền tiếp cận cần cơ khí S-2 trong ba đêm tàu dừng ngoài lịch.',
  },
  {
    id: 'ev2_minh_memo',
    num: 10,
    name: 'Giấy nhắc tay của Minh',
    location: 'Tủ hồ sơ — Phòng trực ga',
    category: 'Che giấu 2013',
    text: '“Chỉ còn 12 cuống — đừng nộp dòng thứ 13 lên tuyến trên kẻo ga bị kiểm tra. Tạm cất phiếu lạ vào hộc gác ghi.”',
    proves: 'Chứng minh ông Minh chủ ý sửa sổ năm 2013 vì sợ kỷ luật hoặc đóng tuyến sớm.',
  },
  {
    id: 'ev2_grease_gloves',
    num: 11,
    name: 'Găng tay dính dầu cần S-2',
    location: 'Trạm gác ghi',
    category: 'Thiết bị 2026',
    text: 'Đôi găng vải cỡ nhỏ đặt cạnh cần gạt S-2 còn dính vết dầu mỡ tươi cùng màu mỡ bôi trục khóa.',
    proves: 'Xác nhận cần cơ khí S-2 vừa được kéo bằng tay gần đây.',
  },
  {
    id: 'ev2_relay_check',
    num: 12,
    name: 'Phiếu kiểm tra nguồn rơ-le',
    location: 'Tủ điện — Trạm gác ghi',
    category: 'Kỹ thuật',
    text: 'Thử nghiệm đã ngắt toàn bộ cầu dao tổng của ga, nhưng bảng báo toa ray số 2 vẫn tự sáng hai giây đúng mốc 00:13.',
    proves: 'Loại trừ giả thuyết Linh hoặc ông Minh dùng điện ga dựng hiện tượng 00:13.',
  },
  {
    id: 'ev2_signal_log_2013',
    num: 13,
    name: 'Nhật ký cảm biến ray 2013',
    location: 'Hộc thép — Trạm gác ghi',
    category: 'Kỹ thuật',
    text: 'Băng in tự động đêm 14 rạng sáng 15/11/2013: 00:13 mất nguồn; 00:13–00:26 cảm biến ray số 2 báo có toa dừng; 00:52 chuyến tàu thật vào ray số 1.',
    proves: 'Khớp độc lập với lời khai ông Tùng nghe tiếng phanh tàu trên sân ga trống lúc 00:13.',
  },
  {
    id: 'ev2_archive_stub',
    num: 14,
    name: 'Phiếu lưu cất dòng #13',
    location: 'Hộc thép — Trạm gác ghi',
    category: 'Che giấu 2013',
    text: 'Tờ phiếu phụ xé rời khỏi sổ 2013, ô tên bị tẩy không đọc được. Góc phiếu có dấu 13 nét gạch giống hệt lề sổ và vé ghế 13 ở nhà hát.',
    proves: 'Cho thấy dấu 13 nét lặp lại cạnh các mục/hồ sơ bị gỡ — chưa đủ kết luận ý nghĩa cuối trước Tập 4.',
  },
  {
    id: 'ev2_radio_slip',
    num: 15,
    name: 'Phiếu hành khách có mã tần số',
    location: 'Dưới bàn — Toa tàu cuối',
    category: 'Toa 00:13',
    text: 'Phiếu hành khách cũ ghi “Không ghi tên — chuyến cuối ray số 2”, góc có dấu 13 nét. Mặt sau viết mã tần số: FM 91.3 • Kênh Đêm (Đài Khuya).',
    proves: 'Móc nối trực tiếp sang Tập 3 (Đài Khuya); không xác nhận phiếu này thuộc về Phúc.',
  },
  {
    id: 'ev2_dead_radio',
    num: 16,
    name: 'Đài thu sóng không pin',
    location: 'Trên bàn — Toa tàu cuối',
    category: 'Toa 00:13',
    text: 'Chiếc đài thu sóng cũ mở khoang pin trống rỗng và không dây nguồn, nhưng kim tần số vẫn rung nhẹ mỗi khi tiếng vọng 00:13 đi qua.',
    proves: 'Xác nhận tín hiệu phát thanh gắn với hiện tượng không dùng nguồn thông thường.',
  },
];

export const EP2_EVIDENCE_BY_ID = Object.fromEntries(EP2_EVIDENCE.map((item) => [item.id, item]));

export const EP2_TICKET_AUDIT_CHECKS = [
  {
    id: 'edge',
    title: '1. Tình trạng mép vé ghế 13 trong ảnh bàn giao',
    options: [
      { value: 'intact', label: 'Nguyên vẹn, không bị rách hay khuyết mép' },
      { value: 'punched', label: 'Có lỗ bấm tam giác khuyết lệch 2 mm' },
      { value: 'torn_stub', label: 'Đã bị xé đôi nộp lại ở cổng ga' },
    ],
    expected: 'intact',
    wrongHint: 'Quan sát kỹ mép phải ảnh vé ghế 13: không có vết cắt hay lỗ bấm tam giác nào.',
  },
  {
    id: 'punch',
    title: '2. Đối chiếu với kìm bấm vé BL-02 của Ga Bạch Liễu',
    options: [
      { value: 'no_bl02', label: 'Chưa từng qua kìm bấm BL-02' },
      { value: 'matched_bl02', label: 'Khớp dấu tam giác của kìm BL-02' },
      { value: 'diff_station', label: 'Đã bấm bằng kìm của ga khác nên hợp lệ' },
    ],
    expected: 'no_bl02',
    wrongHint: 'Kìm BL-02 luôn cắt lỗ tam giác khuyết lệch 2 mm; vé ghế 13 không hề có lỗ này.',
  },
  {
    id: 'conclusion',
    title: '3. Kết luận hợp lệ về chuyến đi của Phúc',
    options: [
      { value: 'not_punched_at_station', label: 'Vé chưa được soát tại ga — chưa thể khẳng định Phúc đã lên tàu' },
      { value: 'definitely_boarded', label: 'Chắc chắn Phúc đã lên chuyến 00:52 và đi mất' },
      { value: 'is_line_13', label: 'Chắc chắn dòng #13 bị xóa trong sổ chính là Phúc' },
    ],
    expected: 'not_punched_at_station',
    wrongHint: 'Không có dấu soát vé thì không thể khẳng định Phúc đã lên tàu hay đồng nhất anh với dòng #13 bị xóa.',
  },
];

export const EP2_SIGNAL_STEPS = [
  { id: 'power_cut', label: 'Cắt cầu dao kiểm tra', desc: 'Tách nguồn chính để đọc rơ-le dự phòng' },
  { id: 'track2_sensor', label: 'Kích hoạt cảm biến ray 2', desc: 'Khôi phục đường ghi năm 2013' },
  { id: 'relay_lock', label: 'Chốt khóa rơ-le 00:13', desc: 'Giữ mạch đồng bộ đúng mốc mất điện' },
  { id: 'release_drawer', label: 'Mở chốt hộc thép', desc: 'Thả khóa ngăn lưu phiếu cũ dưới bảng mạch' },
];

export const EP2_RADIO_BANDS = [
  { id: 'am_day', label: 'AM Ngày' },
  { id: 'fm_night', label: 'FM Đêm' },
  { id: 'shortwave', label: 'Sóng Ngắn' },
];

export const EP2_RADIO_TARGET = {
  band: 'fm_night',
  freq: 91.3,
  tolerance: 0.1,
};

export const EP2_TIMELINE_CARDS = [
  { id: 'show_end', label: 'Buổi diễn cuối tại Nhà Hát Màn Đen hạ màn sớm' },
  { id: 'track2_echo', label: 'Mất điện 13 phút — cảm biến ray 2 báo toa dừng & tiếng phanh trống' },
  { id: 'power_back', label: 'Nguồn điện toàn tuyến trở lại sau 13 phút' },
  { id: 'real_train_12', label: 'Chuyến tàu cuối thật vào ray 1 (chỉ thu 12 cuống vé)' },
  { id: 'ledger_erased', label: 'Sổ bị xóa dòng #13 (chưa rõ danh tính người bị xóa)' },
  { id: 'linh_signal_stop', label: 'Linh kéo cần S-2 chuyển đỏ buộc chuyến tàu dừng ngoài lịch' },
  { id: 'erased_is_phuc', label: 'Ông Minh xóa tên Phúc khỏi sổ sau khi Phúc lên tàu' },
];

export const EP2_TIMELINE_SLOTS = [
  { time: '14/11/2013 • 23:58', expected: 'show_end', note: 'Mốc nối từ hồ sơ Tập 1', evidenceIds: ['ev2_phuc_ticket_ref'] },
  { time: '15/11/2013 • 00:13', expected: 'track2_echo', note: 'Đồng hồ sân ga & cảm biến ray số 2', evidenceIds: ['ev2_station_clock', 'ev2_signal_log_2013'] },
  { time: '15/11/2013 • 00:26', expected: 'power_back', note: 'Kết thúc 13 phút mất điện', evidenceIds: ['ev2_signal_log_2013'] },
  { time: '15/11/2013 • 00:52', expected: 'real_train_12', note: 'Bảng phân ca soát vé của ông Tùng', evidenceIds: ['ev2_shift_sheet', 'ev2_punch_register'] },
  { time: 'Sau 00:52 (2013)', expected: 'ledger_erased', note: 'Sổ hành khách & phiếu lưu cất', evidenceIds: ['ev2_passenger_ledger', 'ev2_archive_stub'] },
  { time: '12–14/11/2026 • 23:54', expected: 'linh_signal_stop', note: 'Nguyên nhân tàu dừng ngoài lịch năm 2026', evidenceIds: ['ev2_driver_report', 'ev2_switch_key_log'] },
];

export const EP2_DEDUCTION_GROUPS = [
  {
    id: 'linh',
    title: 'Linh (2026)',
    question: 'Chứng cứ nào giải thích vì sao chuyến tàu 2026 dừng ngoài lịch?',
    evidenceIds: ['ev2_driver_report', 'ev2_signal_photo', 'ev2_grease_gloves', 'ev2_switch_key_log'],
    options: [
      { value: 'linh_lever', label: 'Biên bản tổ lái + sổ chìa + găng dầu → Linh kéo cần cơ khí S-2 lúc 23:54' },
      { value: 'linh_echo', label: 'Đài không pin + đồng hồ 00:13 → Linh tạo hiện tượng toa ray 2' },
      { value: 'linh_ledger', label: 'Sổ 2013 → Linh xóa dòng #13 để giữ hợp đồng' },
    ],
    expected: 'linh_lever',
    wrongHint: 'Biên bản tổ lái ghi tín hiệu đỏ cơ khí lúc 23:54, khớp sổ chìa và đôi găng dính dầu của Linh.',
  },
  {
    id: 'tung',
    title: 'Tùng & Vé ghế 13',
    question: 'Đối chiếu kìm BL-02 và bảng phân ca chứng minh điều gì?',
    evidenceIds: ['ev2_phuc_ticket_ref', 'ev2_punch_register', 'ev2_shift_sheet'],
    options: [
      { value: 'ticket_unpunched', label: 'Vé ghế 13 chưa từng qua kìm BL-02; tàu thật 00:52 chỉ thu 12 cuống vé' },
      { value: 'ticket_used', label: 'Vé ghế 13 đã được ông Tùng soát lúc 00:13' },
      { value: 'tung_erased', label: 'Ông Tùng tự tay xóa dòng #13 trong sổ trực ga' },
    ],
    expected: 'ticket_unpunched',
    wrongHint: 'Ảnh mép vé ghế 13 nguyên vẹn, không có vết tam giác của kìm BL-02.',
  },
  {
    id: 'minh',
    title: 'Minh & Sổ 2013',
    question: 'Bằng chứng nào chứng minh việc xóa dòng #13 trong sổ hành khách?',
    evidenceIds: ['ev2_passenger_ledger', 'ev2_minh_memo', 'ev2_archive_stub'],
    options: [
      { value: 'minh_erased', label: 'Sổ sửa 13→12 + giấy nhắc tay + phiếu lưu → Minh xóa dòng #13 (chưa rõ là ai)' },
      { value: 'minh_phuc', label: 'Ông Minh xác nhận người bị xóa chắc chắn là Phúc' },
      { value: 'minh_signal', label: 'Ông Minh kéo cần S-2 ba đêm liền năm 2026' },
    ],
    expected: 'minh_erased',
    wrongHint: 'Giấy nhắc tay của Minh và phiếu lưu tẩy tên chỉ chứng minh hành vi xóa sổ, không xác định được danh tính dòng #13.',
  },
  {
    id: 'mystery',
    title: 'Hiện tượng 00:13 & Móc nối',
    question: 'Chứng cứ nào tách biệt hiện tượng 00:13 và chỉ ra đầu mối tiếp theo?',
    evidenceIds: ['ev2_relay_check', 'ev2_signal_log_2013', 'ev2_dead_radio', 'ev2_radio_slip'],
    options: [
      { value: 'echo_to_radio', label: 'Phiếu nguồn rơ-le + cảm biến ray 2 + phiếu dấu 13 nét → tín hiệu 00:13 thật, dẫn tới Đài Khuya' },
      { value: 'all_human', label: 'Tất cả hiện tượng đều do Linh và Minh dùng điện ga dựng lên' },
      { value: 'phuc_confirmed', label: 'Phiếu hành khách chứng minh Phúc còn sống và đang ở Đài Khuya' },
    ],
    expected: 'echo_to_radio',
    wrongHint: 'Phiếu kiểm tra chứng minh bảng báo toa sáng khi ngắt cầu dao; phiếu trong toa ghi FM 91.3 dẫn tới Đài Khuya nhưng không xác nhận số phận Phúc.',
  },
];

export const EP2_FINAL_QUESTIONS = [
  {
    id: 'q1',
    prompt: '1. Ai kéo cần tín hiệu S-2 khiến chuyến tàu 2026 dừng ngoài lịch?',
    options: [
      { value: 'linh', label: 'Linh' },
      { value: 'minh', label: 'Minh' },
      { value: 'tung', label: 'Tùng' },
    ],
    expected: 'linh',
    wrongHint: 'Sổ giao chìa, găng tay dính dầu và biên bản tổ lái lúc 23:54 đều chỉ ra Linh.',
  },
  {
    id: 'q2',
    prompt: '2. Vé ghế 13 của Phúc đã được soát tại Ga Bạch Liễu chưa?',
    options: [
      { value: 'unpunched', label: 'Chưa từng qua kìm bấm BL-02' },
      { value: 'punched', label: 'Đã soát lúc 00:13' },
      { value: 'lost_at_gate', label: 'Đã xé nộp ở cổng ray 1' },
    ],
    expected: 'unpunched',
    wrongHint: 'Đối chiếu ảnh vé với kìm BL-02 cho thấy mép vé hoàn toàn nguyên vẹn.',
  },
  {
    id: 'q3',
    prompt: '3. Ai sửa tổng 13→12 và cạo xóa dòng #13 trong sổ năm 2013?',
    options: [
      { value: 'minh', label: 'Minh' },
      { value: 'linh', label: 'Linh' },
      { value: 'tung', label: 'Tùng' },
    ],
    expected: 'minh',
    wrongHint: 'Giấy nhắc tay trong tủ hồ sơ và phiếu lưu cất xác nhận ông Minh là người xóa dòng #13.',
  },
  {
    id: 'q4',
    prompt: '4. Có đủ chứng cứ kết luận người bị xóa khỏi sổ là Phúc hay không?',
    options: [
      { value: 'unknown', label: 'Chưa đủ chứng cứ — danh tính dòng #13 vẫn để mở' },
      { value: 'yes_phuc', label: 'Có, chắc chắn dòng #13 là Phúc' },
      { value: 'yes_alive', label: 'Có, Phúc đã đi tàu sang Đài Khuya' },
    ],
    expected: 'unknown',
    wrongHint: 'Vé của Phúc chưa qua kìm soát và tên trên phiếu lưu đã bị tẩy — không được suy diễn dòng #13 là Phúc.',
  },
  {
    id: 'q5',
    prompt: '5. Đầu mối tần số FM 91.3 dẫn điều tra sang địa điểm nào?',
    options: [
      { value: 'dai_khuya', label: 'Đài Khuya' },
      { value: 'nha_hat', label: 'Nhà Hát Màn Đen' },
      { value: 'kho_luu_tru', label: 'Kho Lưu Trữ thị trấn' },
    ],
    expected: 'dai_khuya',
    wrongHint: 'Mặt sau phiếu hành khách trong toa 00:13 ghi rõ FM 91.3 • Kênh Đêm — Đài Khuya.',
  },
];

// Toàn bộ hội thoại Tập 2 — điều tra viên hoàn toàn trung tính giới tính.
export const EP2_DIALOGUES = {
  linh_intro: [
    { speaker: 'linh', text: '“Bạn là người bên lưu trữ vừa từ Vọng Lâm xuống?”' },
    { speaker: 'investigator', text: '“Đúng vậy. Biên bản nói chuyến tàu cuối vừa dừng ở đây dù không có trong lịch chạy.”' },
    { speaker: 'linh', text: '“Từ ba hôm nay, đúng gần nửa đêm tàu đều dừng lại. Đồng hồ mái che thì đứng ở 00:13 nhiều năm rồi. Cấp trên định cuối tháng tháo dỡ cả ga này.”' },
    { speaker: 'investigator', text: '“Cô trực gác ghi đêm nay. Có ai đụng vào cột đèn tín hiệu S-2 không?”' },
    { speaker: 'linh', text: '“Không ai xuống ga giờ này cả. Chắc hệ thống điện cũ tự chập… hay lại là chuyện người ta vẫn đồn từ năm 2013.”' },
    { speaker: 'investigator', text: '“Tôi cần kiểm tra bảng lịch chạy, cột đèn S-2 và cả phòng trực bên trong.”' },
    { speaker: 'linh', text: '“Phòng chờ đang mở. Tôi mở cửa hành lang phòng trực và trạm gác ghi khi bạn kiểm tra xong lịch chạy sân ga.”' },
  ],
  linh_confront: [
    { speaker: 'investigator', text: '“Biên bản tổ lái ghi tín hiệu đỏ cơ khí tại cột S-2 lúc 23:54. Sổ giao chìa có chữ ký cô cả ba đêm, còn đôi găng sau cần gạt dính dầu mỡ tươi.”' },
    { speaker: 'linh', text: '“Tôi kéo cần S-2. Không phải do ma hay chập điện.”' },
    { speaker: 'investigator', text: '“Vì sao cô buộc chuyến tàu cuối dừng ngoài lịch?”' },
    { speaker: 'linh', text: '“Cuối tháng họ dỡ ga, cắt hợp đồng hết. Tôi muốn tạo biên bản dừng khẩn để tuyến trên phải xuống kiểm tra sổ sách và trì hoãn tháo dỡ. Chỉ có vậy mới giữ được cả chỗ làm lẫn hồ sơ cũ.”' },
    { speaker: 'investigator', text: '“Lý do đó không xóa được trách nhiệm thao túng tín hiệu đường sắt. Tôi sẽ ghi rõ phần này vào hồ sơ.”' },
    { speaker: 'linh', text: '“Tôi chịu trách nhiệm. Nhưng điều tra viên hãy kiểm tra phiếu đo nguồn rơ-le trong trạm gác ghi — lúc 00:13, dù tôi không đụng gì và cầu dao đã ngắt, bảng báo toa ray số 2 vẫn tự sáng.”' },
  ],
  tung_first: [
    { speaker: 'investigator', text: '“Ông Tùng, ông là người soát vé đêm 14 rạng sáng 15/11/2013?”' },
    { speaker: 'tung', text: '“Chuyện mười ba năm rồi. Đêm đó mất điện một lúc, xong tàu vẫn chạy rồi về thôi. Có gì lạ đâu.”' },
    { speaker: 'investigator', text: '“Tôi có ảnh chụp một chiếc vé ghế 13 xuất phát từ Vọng Lâm đêm ấy.”' },
    { speaker: 'tung', text: '“Nhiều khách mua vé xong rồi bỏ chuyến. Tôi không nhớ nổi ai với ai, mà làm ơn đừng kéo tôi vào mấy vụ thiếu cuống vé nữa.”' },
  ],
  tung_confront: [
    { speaker: 'investigator', text: '“Bảng phân ca ghi chuyến cuối vào ga muộn lúc 00:52 ở ray số 1, ông chỉ thu 12 cuống vé bấm kìm BL-02. Còn mép vé ghế 13 này hoàn toàn nguyên vẹn.”' },
    { speaker: 'tung', text: '“Tôi ngại nói ra… sợ người ta bảo tôi già lú hoặc làm thất lạc vé. Nhưng đúng rồi, nếu không có vết tam giác khuyết lệch của kìm BL-02 thì vé ghế 13 đó chưa từng qua tay tôi.”' },
    { speaker: 'investigator', text: '“Vậy 13 phút mất điện trước khi tàu thật tới, chuyện gì đã xảy ra trên sân ga?”' },
    { speaker: 'tung', text: '“Khoảng 00:13, đèn tắt phụt. Tôi nghe rất rõ tiếng phanh tàu kéo dài từ phía ray số 2 — ngay trước mặt — nhưng quay ra thì sân ga trống trơn. Đến 00:52 chuyến tàu thật mới vào ray số 1.”' },
    { speaker: 'investigator', text: '“Ông có thấy ai ở dòng thứ 13 trong sổ hành khách không?”' },
    { speaker: 'tung', text: '“Không. Phần đó tôi không nhìn thấy. Tôi chỉ nhớ chắc chắn mình bấm đúng 12 cuống vé đêm đó.”' },
  ],
  minh_first: [
    { speaker: 'investigator', text: '“Ông Minh, ông phụ trách Ga Bạch Liễu cả năm 2013 lẫn hiện tại?”' },
    { speaker: 'minh', text: '“Tôi giữ sổ sách đúng quy định. Đêm 14 rạng sáng 15/11/2013 có đúng 12 hành khách, khớp đủ 12 cuống vé.”' },
    { speaker: 'investigator', text: '“Vậy sao có dấu hiệu thiếu người trên chuyến cuối?”' },
    { speaker: 'minh', text: '“Nếu điều tra viên định đổ chuyện ga sắp tháo dỡ cho sai phạm cũ thì không có bằng chứng đâu.”' },
  ],
  minh_confront: [
    { speaker: 'investigator', text: '“Tổng sổ bị sửa từ 13 thành 12, dòng số 13 bị cạo giấy, giấy nhắc tay của ông và tờ phiếu lưu có dấu 13 nét trong hộc thép đều đã khớp nhau.”' },
    { speaker: 'minh', text: '“Đêm đó có 13 dòng nhưng Tùng chỉ nộp 12 cuống. Tôi sợ tuyến trên kỷ luật, cắt ngân sách rồi đóng ga ngay lập tức… nên tôi cạo dòng thứ 13 và cất phiếu thừa vào hộc gác ghi.”' },
    { speaker: 'investigator', text: '“Người bị xóa ở dòng 13 có phải quản lý sân khấu Phúc không?”' },
    { speaker: 'minh', text: '“Tôi không biết người đó là ai. Tên trên phiếu đã bị tẩy trước khi tôi kịp đọc rõ. Và tôi nói thẳng, chuyện sửa sổ là lỗi của tôi — tôi nhận trách nhiệm trong báo cáo.”' },
    { speaker: 'investigator', text: '“Còn dấu 13 nét ở lề sổ và trên tờ phiếu?”' },
    { speaker: 'minh', text: '“Tôi tưởng đó là ký hiệu kiểm kê cũ, nhưng không biết ai gạch. Nó xuất hiện sẵn ngay cạnh chỗ trống bị xóa.”' },
  ],
  ending_dialogue: [
    { speaker: 'linh', text: '“Tôi nhận trách nhiệm việc kéo cần S-2 lúc 23:54 để buộc tàu dừng. Nhưng ánh đèn lúc 00:13 và toa tàu trong sương trên ray số 2 không phải việc tôi làm.”' },
    { speaker: 'minh', text: '“Tôi cũng nhận lỗi đã xóa dòng thứ 13 trong sổ năm 2013 và sửa tổng thành 12. Cho tới hôm nay tôi vẫn không biết tên người trên dòng đó.”' },
    { speaker: 'tung', text: '“Vé ghế 13 của Phúc chưa bao giờ qua kìm bấm BL-02 của tôi. Vậy đừng kết luận cậu ấy đã lên chuyến tàu 00:52.”' },
    { speaker: 'investigator', text: '“Vụ việc tại ga đã khép: tàu dừng năm 2026 do Linh, sổ bị xóa năm 2013 do ông Minh, vé của Phúc chưa được soát. Còn dấu 13 nét lặp lại cạnh khoảng trống và tần số FM 91.3 trên phiếu hành khách dẫn thẳng tới Đài Khuya — đó là câu hỏi duy nhất mang sang Hồ Sơ 3.”' },
  ],
};

export const EP2_HINTS = {
  chapter1: {
    title: 'Chương 1 — Chuyến tàu ngoài lịch',
    levels: [
      'Khám phá Sân ga Bạch Liễu: nói chuyện với Linh, kiểm tra đồng hồ 00:13 và cặp hồ sơ bàn giao trên băng ghế.',
      'Kiểm tra bảng lịch chạy và cột đèn tín hiệu S-2 để có bằng chứng ban đầu về vụ tàu dừng.',
      'Sau khi nói với Linh và xem lịch chạy, lối Phòng trực ga và Trạm gác ghi sẽ mở.',
    ],
  },
  ticket_audit: {
    title: 'Câu đố 1 — Đối chiếu kìm bấm vé BL-02',
    levels: [
      'Lấy Hồ sơ bàn giao ở Sân ga và kiểm tra kìm bấm BL-02 tại Quầy vé phòng chờ.',
      'Kìm BL-02 luôn cắt lỗ tam giác khuyết lệch 2 mm — nhìn kỹ mép vé ghế 13 trong ảnh.',
      'Mép vé nguyên vẹn → chưa từng qua kìm BL-02 → chưa thể khẳng định Phúc đã lên tàu.',
    ],
  },
  linh_trace: {
    title: 'Đối chất Linh — Cột tín hiệu S-2',
    levels: [
      'Cần tách riêng vụ tàu dừng lúc 23:54 năm 2026 khỏi hiện tượng 00:13.',
      'Thu Biên bản tổ lái ở hòm thư Phòng chờ, Ảnh đèn S-2, Sổ giao chìa ở Phòng trực và Găng tay dính dầu ở Trạm gác ghi.',
      'Khi có đủ 4 vật chứng, quay lại Sân ga bấm nói chuyện với Linh để đối chất.',
    ],
  },
  signal_circuit: {
    title: 'Câu đố 2 — Khôi phục mạch tín hiệu',
    levels: [
      'Để đọc mạch ghi cũ năm 2013, trước hết phải ngắt nguồn điện chính.',
      'Sau khi kích hoạt cảm biến ray 2, cần chốt khóa rơ-le đúng mốc 00:13 trước khi mở ngăn.',
      'Thứ tự đúng: Cắt cầu dao → Cảm biến ray 2 → Chốt rơ-le 00:13 → Mở chốt hộc thép.',
    ],
  },
  echo_car: {
    title: 'Toa tàu cuối — Tiếng vọng 00:13',
    levels: [
      'Khi đủ 5 bước điều tra, khe sương ray số 2 ở bên phải Sân ga sẽ mở lối vào toa tàu.',
      'Mỗi lần vào có 45 giây qua 3 nhịp ánh sáng; hết giờ bạn chỉ bị đưa về Sân ga và luôn vào lại được.',
      'Nhặt cả Đài thu sóng không pin trên bàn lẫn Phiếu hành khách dưới mép bàn.',
    ],
  },
  radio_tuning: {
    title: 'Câu đố 3 — Dò tần số Đài Khuya',
    levels: [
      'Đọc mặt sau của Phiếu hành khách tìm thấy dưới bàn trong Toa tàu cuối.',
      'Tín hiệu không phát ở băng AM hay Sóng Ngắn — hãy chọn băng FM Đêm.',
      'Chỉnh tần số về đúng 91.3 MHz trên băng FM Đêm.',
    ],
  },
  timeline: {
    title: 'Câu đố 4 — Dựng dòng thời gian tại ga',
    levels: [
      'Phân biệt rõ chuyến tàu 00:13 (chỉ có tín hiệu ray 2 trống) với chuyến thật 00:52 (ray 1, 12 cuống vé).',
      'Mốc 2026 (23:54) là do Linh kéo cần S-2, tách biệt hẳn khỏi sự kiện 2013.',
      'Ở mốc Sau 00:52 (2013), chọn “Sổ bị xóa dòng #13 (chưa rõ danh tính)”, không chọn “xóa tên Phúc”.',
    ],
  },
  deduction: {
    title: 'Câu đố 5 — Bảng suy luận cuối Tập 2',
    levels: [
      'Phải hoàn thành cả 5 điều kiện bắt buộc: Timeline, 4 nhóm chứng cứ, đối chất Linh, đối chất Minh và dò tần số FM 91.3.',
      'Không suy diễn người bị xóa là Phúc và không xác nhận Phúc còn sống hay đã chết.',
      'Đáp án 5 câu cuối: Linh → Chưa từng qua kìm bấm BL-02 → Minh → Chưa đủ chứng cứ → Đài Khuya.',
    ],
  },
};

export const EP2_INITIAL_REQUIRED_FLAGS = [
  'talked_to_linh',
  'inspected_station_clock',
  'inspected_timetable',
  'inspected_signal_photo',
  'found_ticket_ref',
  'unlocked_interior',
  'solved_ticket_audit',
  'confronted_tung',
  'confronted_linh',
  'solved_signal_circuit',
  'inspected_signal_log_2013',
  'confronted_minh',
  'entered_echo_car',
  'found_radio_slip',
  'solved_radio_tuning',
  'solved_timeline',
  'submitted_final_deduction',
];

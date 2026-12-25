// Toàn bộ dữ liệu tĩnh tiếng Việt cho Hồ Sơ 13 — Tập 1: Nhà Hát Màn Đen.
// Nội dung hội thoại, vật chứng và lời giải bám sát GDD và Script đi kèm.

export const SAVE_KEY = 'hoso13_ep1_save_v1';
export const SETTINGS_KEY = 'hoso13_ep1_settings_v1';

export const INTRO_TEXT =
  'Vọng Lâm, 14/11/2026. Nhà hát Màn Đen sắp được cải tạo. Hồ sơ của nó chưa từng được khép lại.';

export const SCENES = {
  exterior: {
    id: 'exterior',
    name: 'Mặt tiền nhà hát',
    shortName: 'Ngoài phố',
    subtitle: 'Phố cũ Vọng Lâm, màn đêm buông xuống Nhà Hát Màn Đen',
    exits: ['foyer'],
  },
  foyer: {
    id: 'foyer',
    name: 'Sảnh',
    shortName: 'Sảnh',
    subtitle: 'Quầy vé phủ bụi, bảng thông báo cải tạo và chiếc đồng hồ dừng lúc 00:13',
    exits: ['exterior', 'auditorium', 'office', 'backstage'],
  },
  auditorium: {
    id: 'auditorium',
    name: 'Khán phòng',
    shortName: 'Khán phòng',
    subtitle: 'Ghế nhung đỏ phủ bụi, sân khấu lớn và tấm rèm nặng',
    exits: ['foyer', 'backstage'],
  },
  backstage: {
    id: 'backstage',
    name: 'Hậu trường',
    shortName: 'Hậu trường',
    subtitle: 'Thùng đạo cụ, tủ giao chìa khóa và lối vào phòng hóa trang',
    exits: ['auditorium', 'dressing', 'booth', 'foyer'],
  },
  dressing: {
    id: 'dressing',
    name: 'Phòng hóa trang',
    shortName: 'Hóa trang',
    subtitle: 'Gương nứt, trang phục cũ và bức tường không khớp bản vẽ',
    exits: ['backstage', 'office'],
  },
  booth: {
    id: 'booth',
    name: 'Phòng điều khiển',
    shortName: 'Điều khiển',
    subtitle: 'Bàn đèn cue, bảng âm thanh và thiết bị kỹ thuật cũ lẫn mới',
    exits: ['backstage', 'auditorium'],
  },
  office: {
    id: 'office',
    name: 'Văn phòng giám đốc',
    shortName: 'Văn phòng',
    subtitle: 'Thư từ, bản vẽ sửa đổi và điện thoại bàn cũ nối với bà Vân',
    exits: ['foyer', 'dressing'],
  },
  room13: {
    id: 'room13',
    name: 'Phòng 13',
    shortName: 'Phòng 13',
    subtitle: 'Căn phòng không tồn tại trên sơ đồ mới — chỉ hiện ra trong tiếng vọng 00:13',
    exits: ['dressing'],
  },
};

export const SCENE_ORDER = [
  'exterior',
  'foyer',
  'auditorium',
  'backstage',
  'dressing',
  'booth',
  'office',
  'room13',
];

export const CHAPTERS = [
  { id: 1, title: 'Chương 1 — Tiếng nói sau rèm', goal: 'Nói chuyện với Khoa, kiểm tra đồng hồ 00:13, nghe tiếng vọng trong khán phòng và mở lối hậu trường.' },
  { id: 2, title: 'Chương 2 — Lời khai không khớp', goal: 'Thẩm vấn bà Hòa, liên hệ bà Vân, thu thập bản vẽ cũ, ảnh đội diễn và lịch tập.' },
  { id: 3, title: 'Chương 3 — Thiết bị của người sống', goal: 'Giải chuỗi ánh sáng ở phòng điều khiển, lần dấu dây loa và đối chất Khoa.' },
  { id: 4, title: 'Chương 4 — Căn phòng bị xóa', goal: 'Căn hai bản vẽ để tìm cửa ẩn sau gương nứt, bước vào tiếng vọng 00:13 và tìm bằng chứng của Phúc.' },
  { id: 5, title: 'Chương 5 — Cảnh cuối', goal: 'Ghép băng ghi âm, dựng lại dòng thời gian, đối chất bà Hòa và hoàn tất bảng suy luận cuối.' },
];

export const CHARACTERS = {
  investigator: { id: 'investigator', name: 'Điều tra viên', role: 'Người được kho lưu trữ cử đến' },
  khoa: { id: 'khoa', name: 'Khoa', role: 'Người trông coi nhà hát (29 tuổi)' },
  hoa: { id: 'hoa', name: 'Hòa', role: 'Giám đốc cũ (68 tuổi)' },
  van: { id: 'van', name: 'Vân', role: 'Diễn viên chính buổi diễn cuối (38 tuổi)' },
  phuc: { id: 'phuc', name: 'Phúc', role: 'Quản lý sân khấu mất tích năm 2013' },
  echo: { id: 'echo', name: 'Tiếng vọng 00:13', role: '[tiếng vọng không rõ nguồn]' },
};

// 18 vật chứng theo đúng GDD §8 và nguyên văn Script §5
export const EVIDENCE = [
  {
    id: 'ev_clock',
    num: 1,
    name: 'Đồng hồ 00:13',
    location: 'Sảnh',
    category: 'Thời gian',
    text: 'Đồng hồ treo tường dừng đúng 00:13. Lớp bụi phủ kín viền kính và không có dấu hiệu bị tháo kim hay chỉnh gần đây.',
  },
  {
    id: 'ev_current_plan',
    num: 2,
    name: 'Sơ đồ hiện tại',
    location: 'Quầy vé — Sảnh',
    category: 'Hồ sơ',
    text: 'Mặt bằng hậu trường hiện hành: ghi 12 phòng hóa trang, chiều dài hành lang 12,8 m. Vết khung cũ còn hằn trên quầy vé.',
  },
  {
    id: 'ev_old_plan',
    num: 3,
    name: 'Bản vẽ cũ',
    location: 'Văn phòng giám đốc',
    category: 'Hồ sơ',
    text: 'Sơ đồ hậu trường — bản lưu 2009. Có 13 phòng hóa trang. Phòng 13 nằm sau phòng 12; cửa mở từ mặt tường gương. Chiều dài hành lang: 16 m.',
  },
  {
    id: 'ev_program',
    num: 4,
    name: 'Chương trình diễn',
    location: 'Hàng ghế 4 — Khán phòng',
    category: 'Sân khấu',
    text: 'Nhà Hát Màn Đen — Đêm diễn cuối. 23:10, Cảnh I. 23:32, Cảnh II. 23:58, hạ màn. Trang cuối bị xé, chỉ còn dòng viết tay: “Không phát cue số 13.” Bên lề ghi nhắc sân khấu: “ánh trăng / cửa mở / còi tàu / cắt toàn bộ”.',
  },
  {
    id: 'ev_light_log',
    num: 5,
    name: 'Nhật ký ánh sáng',
    location: 'Ngăn bàn điều khiển',
    category: 'Kỹ thuật',
    text: 'Đêm 14 rạng sáng 15/11/2013. 00:13 — mất nguồn chính. 00:17 — tín hiệu cue 13 nhận từ bàn số 2 dù bàn không có nguồn. 00:26 — nguồn trở lại. Không tìm thấy người gửi tín hiệu.',
  },
  {
    id: 'ev_timer',
    num: 6,
    name: 'Bộ hẹn giờ',
    location: 'Sau bàn điều khiển',
    category: 'Thiết bị hiện trường',
    text: 'Bộ hẹn giờ điện tử nhỏ gắn sau bàn điều khiển. Bề mặt còn dấu tay lau bụi mới.',
  },
  {
    id: 'ev_speaker_wire',
    num: 7,
    name: 'Dây loa giấu sau rèm',
    location: 'Rèm trái & hộp đạo cụ',
    category: 'Thiết bị hiện trường',
    text: 'Sợi dây điện mới màu đen giấu dọc rèm trái sân khấu, dẫn tới chiếc loa nhỏ nằm trong hộp đạo cụ hậu trường. Loa phát ra ba tiếng gõ khô, đều, cố định từ một hướng; còn âm thanh lúc 00:13 nghe lan rộng, không xác định được hướng.',
  },
  {
    id: 'ev_key_log',
    num: 8,
    name: 'Sổ giao chìa khóa',
    location: 'Tủ hậu trường',
    category: 'Hồ sơ lưu trữ',
    text: 'Nhật ký mượn–trả chìa khu sân khấu & phòng điều khiển: 07/11/2026 (22:40–00:35) — Khoa ký; 10/11/2026 (22:55–00:30) — Khoa ký; 13/11/2026 (23:05–00:25) — Khoa ký.',
  },
  {
    id: 'ev_cast_photo',
    num: 9,
    name: 'Ảnh đội diễn',
    location: 'Phòng hóa trang',
    category: 'Nhân chứng',
    text: 'Bức ảnh chụp sau buổi diễn cuối ngày 14/11/2013. Phúc đứng cạnh một tấm gương có vết nứt hình chéo. Vân vẫn mặc áo diễn đứng sát cánh gà.',
  },
  {
    id: 'ev_rehearsal_schedule',
    num: 10,
    name: 'Lịch tập có chữ Vân',
    location: 'Phòng hóa trang',
    category: 'Nhân chứng',
    text: 'Tờ lịch tập đêm 14 rạng sáng 15/11/2013 có chữ ký nháy của Vân bên cạnh mốc giờ 00:10.',
  },
  {
    id: 'ev_hoa_letter',
    num: 11,
    name: 'Thư của Hòa',
    location: 'Tủ hồ sơ — Văn phòng',
    category: 'Hồ sơ lưu trữ',
    text: 'Gửi bộ phận sửa chữa: xây kín cửa phụ sau phòng hóa trang. Xóa ký hiệu phòng 13 khỏi bản sao sơ đồ mới. Không ghi lý do vào hồ sơ công khai. — Hòa',
  },
  {
    id: 'ev_power_check',
    num: 12,
    name: 'Phiếu kiểm tra điện',
    location: 'Phòng điều khiển',
    category: 'Kỹ thuật',
    text: 'Biên bản kiểm tra gần đây xác nhận nguồn điện khu sân khấu đã bị ngắt hoàn toàn, nhưng ánh đèn lúc 00:13 vẫn sáng trong hai giây.',
  },
  {
    id: 'ev_phuc_tape',
    num: 13,
    name: 'Bản ghi âm của Phúc',
    location: 'Phòng 13 (Tiếng vọng)',
    category: 'Phòng 13',
    text: 'Cuộn băng cassette cũ trên bàn ghi âm, nhãn giấy viết tay mờ dòng “PHÚC • 2013”. Dải băng từ hơi rối và có vết nhiễu nhẹ, chưa nghe rõ nội dung cho tới khi lắp vào máy phát.',
  },
  {
    id: 'ev_train_ticket',
    num: 14,
    name: 'Vé tàu',
    location: 'Dưới bàn ghi âm — Phòng 13',
    category: 'Phòng 13',
    text: 'Vọng Lâm → Bạch Liễu. Ngày 14/11/2013. Chuyến cuối. Ghế 13. Tên hành khách bị cào mất. Ở góc vé khắc thủ công một dấu gồm 13 nét gạch song song.',
  },
  {
    id: 'ev_prop_dust',
    num: 15,
    name: 'Dấu bụi trên tủ đạo cụ',
    location: 'Hậu trường',
    category: 'Thiết bị hiện trường',
    text: 'Trên nóc tủ đạo cụ phủ bụi dày có một vệt vuông sạch bụi kích thước nhỏ, mép bụi còn sắc.',
  },
  {
    id: 'ev_khoa_note',
    num: 16,
    name: 'Ghi chú của Khoa',
    location: 'Kho hậu trường',
    category: 'Hồ sơ lưu trữ',
    text: 'Tôi biết ba tiếng gõ qua loa là giả. Nếu chỉ kể chuyện Phúc mất tích trước đợt cải tạo, không ai chịu mở lại hồ sơ. Tôi đã chọn lừa người bên lưu trữ để kéo họ vào đây — tôi chấp nhận chịu trách nhiệm việc đó.',
  },
  {
    id: 'ev_seal_record',
    num: 17,
    name: 'Biên bản niêm phong',
    location: 'Tủ hồ sơ — Văn phòng',
    category: 'Hồ sơ lưu trữ',
    text: 'Biên bản niêm phong khu phụ sau phòng hóa trang ngay sau đêm Phúc mất tích. Có chữ ký trực tiếp của giám đốc Hòa, không kèm lý do an toàn cụ thể.',
  },
  {
    id: 'ev_chalk_marks',
    num: 18,
    name: 'Vệt phấn trong phòng 13',
    location: 'Phòng 13 (Tiếng vọng)',
    category: 'Phòng 13',
    text: 'Những vệt phấn trắng chạy từ chân bàn ghi âm hướng về phía lối mở sang phòng hóa trang rồi đứt quãng đột ngột sát bức tường cụt — chỉ hiện rõ khi tiếng vọng xảy ra.',
  },
];

export const EVIDENCE_BY_ID = Object.fromEntries(EVIDENCE.map((item) => [item.id, item]));

export const TAPE_CLIPS = {
  A: {
    id: 'A',
    label: 'Bản ghi 2',
    text: '“Vân, mọi người ra hết chưa?”',
  },
  B: {
    id: 'B',
    label: 'Bản ghi 3',
    text: '“Có tiếng ở trong phòng cũ.”',
  },
  C: {
    id: 'C',
    label: 'Bản ghi 1',
    text: '“Bạch Liễu. Chuyến cuối. Có một ghế không có tên.”',
  },
};

export const LIGHT_CUES = [
  { id: 'moon', label: 'Trăng', desc: 'Ánh trăng chiếu nghiêng qua màn' },
  { id: 'door', label: 'Cửa', desc: 'Ánh sáng mở hẹp sau cánh cửa' },
  { id: 'train', label: 'Tàu', desc: 'Đèn tín hiệu kèm tiếng còi tàu' },
  { id: 'dark', label: 'Tắt đèn', desc: 'Cắt toàn bộ về màn đen' },
];

export const TIMELINE_CARDS = [
  { id: 'ev_end_show', label: 'Buổi diễn kết thúc sớm' },
  { id: 'ev_blackout', label: 'Toàn khu vực mất điện' },
  { id: 'ev_van_hears', label: 'Vân nghe Phúc gọi' },
  { id: 'ev_phuc_enters', label: 'Phúc đi vào phòng 13' },
  { id: 'ev_power_back', label: 'Điện trở lại' },
  { id: 'ev_unknown', label: 'Chưa rõ — Phúc rời nhà hát hay biến mất' },
  { id: 'boarded_train', label: 'Phúc lên tàu đi Ga Bạch Liễu' },
];

export const TIMELINE_SLOTS = [
  { time: '23:58', expected: 'ev_end_show', note: 'Đối chiếu tờ Chương trình diễn', evidenceIds: ['ev_program'] },
  { time: '00:13', expected: 'ev_blackout', note: 'Đối chiếu Đồng hồ sảnh & Nhật ký ánh sáng', evidenceIds: ['ev_clock', 'ev_light_log'] },
  { time: '00:17', expected: 'ev_van_hears', note: 'Đối chiếu Nhật ký ánh sáng & lời khai nhân chứng', evidenceIds: ['ev_light_log', 'ev_rehearsal_schedule'] },
  { time: '00:20', expected: 'ev_phuc_enters', note: 'Đối chiếu lời khai nhân chứng, ảnh đội diễn & sơ đồ cũ', evidenceIds: ['ev_cast_photo', 'ev_old_plan'] },
  { time: '00:26', expected: 'ev_power_back', note: 'Đối chiếu Nhật ký ánh sáng', evidenceIds: ['ev_light_log'] },
  { time: 'Sau 00:26', expected: 'ev_unknown', note: 'Đối chiếu vật chứng trong Phòng 13', evidenceIds: ['ev_train_ticket', 'ev_phuc_tape'] },
];

export const DEDUCTION_GROUPS = [
  {
    id: 'khoa',
    title: 'Khoa',
    question: 'Vật chứng nào chứng minh trò dàn dựng hiện tại của Khoa?',
    evidenceIds: ['ev_speaker_wire', 'ev_timer', 'ev_key_log', 'ev_prop_dust', 'ev_khoa_note'],
    options: [
      { value: 'khoa_staged', label: 'Bộ hẹn giờ + dây loa sau rèm → các hiện tượng dàn dựng gần đây' },
      { value: 'khoa_echo', label: 'Micro không cắm điện + vệt phấn → Khoa tạo tiếng vọng 00:13' },
      { value: 'khoa_seal', label: 'Thư niêm phong + bản vẽ sửa → Khoa xây kín phòng 13' },
    ],
    expected: 'khoa_staged',
    wrongHint: 'Hãy đối chiếu lại nhóm vật chứng thiết bị hiện trường cùng tab Lời khai của Khoa trong Sổ tay.',
  },
  {
    id: 'hoa',
    title: 'Hòa',
    question: 'Hòa đã làm gì sau đêm Phúc mất tích?',
    evidenceIds: ['ev_hoa_letter', 'ev_seal_record', 'ev_old_plan', 'ev_current_plan'],
    options: [
      { value: 'hoa_innocent', label: 'Chỉ báo hỏng điện và không sửa hồ sơ' },
      { value: 'hoa_hid', label: 'Thư niêm phong + bản vẽ sửa → phòng 13 bị giấu có chủ ý' },
      { value: 'hoa_train', label: 'Giấu vé tàu và đưa Phúc ra ga' },
    ],
    expected: 'hoa_hid',
    wrongHint: 'Hãy xem lại các giấy tờ lưu trữ trong Văn phòng giám đốc và đối chiếu hai bản vẽ.',
  },
  {
    id: 'van',
    title: 'Vân',
    question: 'Bằng chứng nào đối chiếu được lời khai của Vân?',
    evidenceIds: ['ev_rehearsal_schedule', 'ev_cast_photo'],
    options: [
      { value: 'van_left', label: 'Rời nhà hát trước nửa đêm như lời khai đầu' },
      { value: 'van_stayed', label: 'Lịch tập + ảnh đội diễn → đã ở lại lâu hơn lời khai ban đầu' },
      { value: 'van_staged', label: 'Đặt bộ hẹn giờ để dọa người kiểm kê' },
    ],
    expected: 'van_stayed',
    wrongHint: 'Hãy kiểm tra lại mốc giờ trên giấy tờ ở Phòng hóa trang và tab Lời khai của Vân trong Sổ tay.',
  },
  {
    id: 'phuc',
    title: 'Phúc',
    question: 'Băng ghi âm và vé tàu chứng minh điều gì về Phúc?',
    evidenceIds: ['ev_phuc_tape', 'ev_train_ticket', 'ev_chalk_marks', 'ev_power_check'],
    options: [
      { value: 'phuc_intended', label: 'Băng ghi âm + vé tàu → Phúc định đến Ga Bạch Liễu (chưa rõ đã lên tàu)' },
      { value: 'phuc_boarded', label: 'Vé tàu chứng minh chắc chắn Phúc đã lên chuyến cuối' },
      { value: 'phuc_never', label: 'Phúc chưa từng vào phòng 13' },
    ],
    expected: 'phuc_intended',
    wrongHint: 'Hãy xem lại các vật chứng tìm thấy trong Phòng 13 và kiểm tra mốc “Sau 00:26” trên Dòng thời gian.',
  },
];

export const FINAL_QUESTIONS = [
  {
    id: 'q1',
    prompt: '1. Ai dàn dựng một phần hiện tượng hiện tại?',
    options: [
      { value: 'khoa', label: 'Khoa' },
      { value: 'hoa', label: 'Hòa' },
      { value: 'van', label: 'Vân' },
      { value: 'phuc', label: 'Phúc' },
    ],
    expected: 'khoa',
    wrongHint: 'Hãy đối chiếu lại nhóm vật chứng thiết bị hiện trường và tab Lời khai trong Sổ tay.',
  },
  {
    id: 'q2',
    prompt: '2. Ai ra lệnh xóa phòng 13 khỏi hồ sơ?',
    options: [
      { value: 'hoa', label: 'Hòa' },
      { value: 'khoa', label: 'Khoa' },
      { value: 'van', label: 'Vân' },
    ],
    expected: 'hoa',
    wrongHint: 'Hãy kiểm tra lại các hồ sơ lưu trữ và giấy tờ niêm phong trong Văn phòng giám đốc.',
  },
  {
    id: 'q3',
    prompt: '3. Vân có ở lại nhà hát sau nửa đêm không?',
    options: [
      { value: 'yes', label: 'Có' },
      { value: 'no', label: 'Không' },
    ],
    expected: 'yes',
    wrongHint: 'Hãy xem lại các vật chứng ở Phòng hóa trang cùng tab Lời khai trong Sổ tay.',
  },
  {
    id: 'q4',
    prompt: '4. Phúc có chắc chắn lên tàu không?',
    options: [
      { value: 'insufficient', label: 'Chưa đủ bằng chứng' },
      { value: 'yes', label: 'Có, chắc chắn đã lên tàu' },
      { value: 'no', label: 'Không, anh vẫn còn trong rạp' },
    ],
    expected: 'insufficient',
    wrongHint: 'Hãy kiểm tra lại vật chứng trong Phòng 13 và mốc cuối trên tab Dòng thời gian.',
  },
  {
    id: 'q5',
    prompt: '5. Địa điểm điều tra kế tiếp?',
    options: [
      { value: 'bach_lieu', label: 'Ga Bạch Liễu' },
      { value: 'vong_lam', label: 'Sảnh Nhà Hát Màn Đen' },
      { value: 'archive', label: 'Kho lưu trữ thị trấn' },
    ],
    expected: 'bach_lieu',
    wrongHint: 'Hãy đối chiếu lại nội dung bản ghi âm đã giải mã và chi tiết địa danh trên vật chứng trong Phòng 13.',
  },
];

// Toàn bộ hội thoại đồng bộ với PDF master & Script Tập 1 (điều tra viên trung tính giới tính).
export const DIALOGUES = {
  khoa_intro: [
    { speaker: 'khoa', text: '“Bạn là điều tra viên được kho lưu trữ cử đến?”' },
    { speaker: 'investigator', text: '“Bạn là người gửi hồ sơ?”' },
    { speaker: 'khoa', text: '“Ừ. Tôi không muốn người ta phá nhà hát cải tạo trước khi rõ chuyện gì xảy ra ở đây.”' },
    { speaker: 'investigator', text: '“Báo cáo nói có tiếng nói lúc nửa đêm.”' },
    { speaker: 'khoa', text: '“Đèn bật. Có ba tiếng gõ. Rồi ai đó nói từ sau rèm. Tôi kiểm tra hệ thống nhưng không tìm được nguồn.”' },
    { speaker: 'investigator', text: '“Ai còn giữ chìa khóa?”' },
    { speaker: 'khoa', text: '“Tôi. Bà Hòa có chìa khóa cũ. Còn Vân thì không muốn bước vào đây nữa.”' },
    { speaker: 'khoa', text: '“Tuần tới thợ sẽ vào đập vách. Nếu còn dấu vết nào của Phúc, chỉ vài ngày nữa sẽ bị chôn vùi cùng bức tường. Tôi không muốn hồ sơ đó biến mất lần nữa.”' },
    { speaker: 'investigator', text: '“Nghe hợp lý. Nhưng tôi cần kiểm tra cả thiết bị lẫn lời khai — không chỉ nghe một phía.”' },
    { speaker: 'khoa', text: '“Cứ kiểm tra tự nhiên. Đây là chìa khóa khu công cộng — bạn vào khán phòng xem trước đi.”' },
  ],
  khoa_confront: [
    { speaker: 'investigator', text: '“Dây loa mới sau rèm, bộ hẹn giờ sau bàn điều khiển và sổ mượn chìa khóa đều dẫn tới bạn.”' },
    { speaker: 'khoa', text: '“Tôi dựng ba tiếng gõ. Tôi bật dãy đèn đầu tiên.”' },
    { speaker: 'khoa', text: '“Tôi sợ tuần tới người ta phá tường, nên muốn ép bên lưu trữ cử người tới. Nếu chỉ nộp báo cáo suông, họ sẽ gạt đi như mọi lần.”' },
    { speaker: 'investigator', text: '“Mục tiêu đó không xóa được việc bạn tự dàn dựng và đánh lạc hướng điều tra viên. Tôi sẽ ghi rõ phần này vào hồ sơ.”' },
    { speaker: 'khoa', text: '“Tôi nhận phần đó. Nhưng còn giọng nói lúc 00:13… tôi đã rút nguồn loa và ngắt điện bàn điều khiển rồi, mà đèn và giọng nói vẫn tự xuất hiện.”' },
    { speaker: 'investigator', text: '“Mở kho hậu trường. Từ giờ, mọi thứ bạn chỉ ra tôi đều tự kiểm chứng độc lập.”' },
    { speaker: 'khoa', text: '“Được. Hòa từng khiến cả thị trấn tin Phúc tự bỏ đi — nhưng đừng tin tôi suông, cứ đối chiếu bằng vật chứng.”' },
  ],
  hoa_first: [
    { speaker: 'investigator', text: '“Bà là giám đốc nhà hát vào đêm 14 rạng sáng 15/11/2013?”' },
    { speaker: 'hoa', text: '“Tôi quản lý cả tòa nhà. Đêm đó không có gì ngoài sự cố điện kéo dài 13 phút.”' },
    { speaker: 'investigator', text: '“Trong cùng đêm đó có một quản lý sân khấu mất tích.”' },
    { speaker: 'hoa', text: '“Phúc rời thị trấn. Đó là điều hồ sơ ghi lại và mọi người đều biết.”' },
    { speaker: 'investigator', text: '“Ông ấy rời đi lúc nào, và căn cứ vào đâu?”' },
    { speaker: 'hoa', text: '“Trước khi cúp điện. Điều tra viên nên dừng lại ở hồ sơ đã chốt.”' },
  ],
  hoa_old_plan: [
    { speaker: 'investigator', text: '“Bản vẽ lưu năm 2009 có 13 phòng hóa trang. Bản vẽ mới rút ngắn 3,2 m và xóa phòng 13.”' },
    { speaker: 'hoa', text: '“Nhà hát sửa chữa nhiều lần. Một căn phòng bị bỏ đi trên giấy không chứng minh được chuyện gì đã xảy ra trong đêm đó.”' },
  ],
  hoa_letter: [
    { speaker: 'investigator', text: '“Bà ký lệnh xây kín cửa phụ ngay sau khi Phúc biến mất, không ghi lý do vào hồ sơ công khai.”' },
    { speaker: 'hoa', text: '“Tôi ký lệnh đóng một khu vực nguy hiểm.”' },
    { speaker: 'investigator', text: '“Nguy hiểm vì kết cấu, hay vì thứ bà đã nghe? Nếu thực sự không an toàn, vì sao tuần tới đội cải tạo lại được phép vào mà không có cảnh báo?”' },
    { speaker: 'hoa', text: '“Có những cánh cửa không nên mở lại. Tôi không nói thêm khi bên lưu trữ chưa đưa đủ chứng cứ.”' },
  ],
  hoa_confront: [
    { speaker: 'investigator', text: '“Thư chỉ đạo xây kín, biên bản niêm phong có chữ ký bà, bản vẽ gốc 16 m, lời khai sửa đổi của Vân và tấm vé ghế 13 trong Phòng 13 đều đã nằm trên bàn.”' },
    { speaker: 'hoa', text: '“Đêm đó… tôi nghe tiếng nói đi qua đường liên lạc dù toàn bộ nguồn điện đã tắt.”' },
    { speaker: 'investigator', text: '“Bà biết Phúc đã bước vào căn phòng ấy.”' },
    { speaker: 'hoa', text: '“Tôi biết cậu ấy biến mất sau cánh cửa đó. Tôi sợ nếu ai nghe thấy rồi mở lại, chuyện tương tự sẽ xảy ra. Tôi nghĩ bịt kín đi là an toàn.”' },
    { speaker: 'investigator', text: '“Nỗi sợ giải thích vì sao bà đóng cửa, nhưng không xóa trách nhiệm việc sửa hồ sơ. Suốt 13 năm, hồ sơ ghi Phúc đã rời thị trấn — và nhà hát sắp cải tạo mà không ai biết có khoảng trống phía sau tường.”' },
    { speaker: 'hoa', text: '“Tôi đã chọn nói dối để che phần tôi không dám đối mặt. Tôi chấp nhận ghi nhận việc sửa hồ sơ vào báo cáo. Về tấm vé tàu đi Bạch Liễu… tôi thực sự không biết gì.”' },
  ],
  van_first_no_schedule: [
    { speaker: 'van', text: '“Tôi đã khai với bên lưu trữ rồi. Tôi rời nhà hát trước nửa đêm.”' },
    { speaker: 'investigator', text: '“Bà không nghe hoặc thấy gì khác thường trước khi rời đi sao?”' },
    { speaker: 'van', text: '“Tôi chỉ nghe loáng thoáng có tiếng gọi từ phía sân khấu, tôi nghĩ là do loa thử âm. Tôi không nhìn thấy ai cả.”' },
    { speaker: 'investigator', text: '“Tôi sẽ kiểm tra lại phòng hóa trang và đối chiếu giờ ra vào đêm đó.”' },
  ],
  van_first: [
    { speaker: 'van', text: '“Tôi đã khai với bên lưu trữ rồi. Tôi rời nhà hát trước nửa đêm.”' },
    { speaker: 'investigator', text: '“Tờ lịch tập có chữ ký nháy của bà ngay cạnh mốc 00:10.”' },
    { speaker: 'van', text: '“Tôi… ở lại lấy áo khoác thôi. Điều đó không có nghĩa tôi thấy Phúc.”' },
    { speaker: 'investigator', text: '“Bà đã nghe gì trong lúc còn ở nhà hát?”' },
    { speaker: 'van', text: '“Một tiếng gọi. Tôi nghĩ là từ loa. Tôi không muốn nói sai.”' },
  ],
  van_confront: [
    { speaker: 'investigator', text: '“Lịch tập 00:10 có chữ ký bà và ảnh đội diễn cho thấy bà vẫn mặc áo diễn cạnh cánh gà sau khi hạ màn.”' },
    { speaker: 'van', text: '“Tôi đã định đi… nhưng tôi sợ nếu kể ra thứ không giải thích được, mọi người sẽ bảo tôi bịa chuyện hoặc đổ lỗi cho tôi.”' },
    { speaker: 'investigator', text: '“Bà hãy tách rõ từng việc: lúc nào bà nghe thấy, lúc nào bà tận mắt thấy, và phần nào bà không chắc?”' },
    { speaker: 'van', text: '“Khoảng 00:17, khi còn đứng ở cánh gà, tôi nghe Phúc gọi vọng lại từ sau khu hóa trang. Một lúc sau, chừng 00:20, tôi quay lại tìm thì thấy Phúc bước qua một cánh cửa lạ — chỗ mà hôm nay chỉ còn bức tường.”' },
    { speaker: 'investigator', text: '“Bà có nhìn thấy đó là Phòng 13 hay thấy bên trong có gì không?”' },
    { speaker: 'van', text: '“Tôi không biết nó tên gì hay số mấy. Tôi cũng không thấy bên trong. Tôi chỉ chắc chắn cánh cửa đóng lại ngay sau lưng anh ấy, rồi 00:26 điện sáng lên thì cả cửa lẫn Phúc đều không còn ở đó. Chuyện sau 00:26 tôi không biết.”' },
  ],
  ending_dialogue: [
    { speaker: 'hoa', text: '“Tôi chịu trách nhiệm việc đã bịt phòng 13 và sửa hồ sơ. Tôi không biết Phúc đã đi đâu — chỉ biết căn phòng không còn đó khi đèn sáng lại.”' },
    { speaker: 'khoa', text: '“Tôi cũng nhận phần tự dàn dựng tiếng gõ để kéo người tới. Nhưng tiếng vọng 00:13 và chiếc vé ghế 13 không phải thứ tôi tạo ra.”' },
    { speaker: 'investigator', text: '“Băng ghi âm và vé tàu chỉ dẫn đến Ga Bạch Liễu. Chưa có bằng chứng Phúc đã lên tàu, và dấu 13 nét trên vé vẫn chưa rõ nguồn gốc.”' },
    { speaker: 'khoa', text: '“Vậy bước tiếp theo nằm ở nhà ga — lần này tôi không giấu gì nữa.”' },
  ],
};

// Gợi ý 3 mức cho từng câu đố / giai đoạn
export const HINTS = {
  chapter1: {
    title: 'Chương 1 — Tiếng nói sau rèm',
    levels: [
      'Hãy khám phá Sảnh: nói chuyện với Khoa, kiểm tra đồng hồ 00:13 và quầy vé.',
      'Vào Khán phòng để khảo sát khu vực Sân khấu, Rèm trái và Hàng ghế 4.',
      'Kiểm tra xem bạn đã nói chuyện với người trông coi ở Sảnh và khảo sát Sân khấu chưa; sau đó dùng chìa khóa đã nhận để thử lại cửa lối cánh gà.',
    ],
  },
  chapter2: {
    title: 'Chương 2 — Lời khai không khớp',
    levels: [
      'Mở Văn phòng giám đốc và Phòng hóa trang từ Bản đồ hoặc các cửa nối.',
      'Gặp bà Hòa và rà soát giấy tờ trong Văn phòng giám đốc cùng các vật dụng lưu lại ở Phòng hóa trang.',
      'Đối chiếu các mốc giờ trên giấy tờ, hình ảnh ở Văn phòng và Phòng hóa trang với lời khai ban đầu của bà Vân; khi thấy chi tiết lệch giờ, hãy liên hệ lại qua điện thoại trong Văn phòng.',
    ],
  },
  light_sequence: {
    title: 'Câu đố 2 — Chuỗi tín hiệu ánh sáng',
    levels: [
      'Tìm ghi chú sân khấu còn sót lại từ đêm diễn cuối ở khu vực Khán phòng.',
      'Kiểm tra phần ghi chú viết tay bên lề tờ Chương trình diễn (Hàng ghế 4) để xem chuỗi ký hiệu đi theo thứ tự nào.',
      'Đối chiếu lần lượt từng cụm trong ghi chú bên lề tờ Chương trình diễn với 4 thẻ tín hiệu trên bàn đèn từ đầu đến cuối.',
    ],
  },
  speaker_trace: {
    title: 'Câu đố 3 — Phân biệt tiếng gõ giả và tiếng vọng thật',
    levels: [
      'So sánh đặc điểm âm thanh nghe được ở khu vực rèm/đạo cụ với âm thanh xuất hiện trên sân khấu.',
      'Đối chiếu 3 nhóm dấu vết: khu vực rèm trái và hộp đạo cụ, thiết bị phía sau bàn điều khiển, và sổ mượn chìa khóa ở Hậu trường.',
      'Khi đã thu đủ dấu vết ở cả ba khu vực (rèm/đạo cụ, Phòng điều khiển và Hậu trường), hãy quay lại Sảnh hỏi trực tiếp người liên quan.',
    ],
  },
  blueprint: {
    title: 'Câu đố 1 — Căn bản vẽ tìm cửa ẩn',
    levels: [
      'Đặt hai bản vẽ (hiện hành và bản lưu 2009) cạnh nhau để so sánh tổng chiều dài và số phòng ở khu hậu trường.',
      'Dịch chuyển bản vẽ 2009 sao cho 3 mốc cố định (Lối vào, Góc sân khấu, Cầu thang) chồng khít lên sơ đồ hiện hành.',
      'Khi 3 mốc đã khớp, quan sát xem phần chênh giữa hai bản vẽ nằm sát bức tường nào, rồi đọc lại ghi chú cửa mở trên bản vẽ cũ để kiểm tra vị trí tương ứng.',
    ],
  },
  echo_room13: {
    title: 'Khám phá tiếng vọng — Phòng 13',
    levels: [
      'Phòng 13 có ba nhịp ánh sáng; mỗi lần bước vào có 45 giây và bạn luôn có thể quay lại từ Phòng hóa trang.',
      'Rà soát kỹ các vị trí dễ bỏ sót trong phòng: trên mặt bàn, gầm bàn và trên mặt sàn.',
      'Nếu hết 45 giây mà chưa kiểm tra xong các điểm quanh bàn và sàn, hãy quay lại từ Phòng hóa trang để tiếp tục thu thập.',
    ],
  },
  tape: {
    title: 'Băng cassette của Phúc',
    levels: [
      'Đọc kỹ nội dung bản chép của từng đoạn băng hiển thị bên dưới máy phát.',
      'Xếp các đoạn theo diễn biến tự nhiên của cuộc ghi âm: câu mở đầu xác nhận không gian, rồi đến âm thanh phát sinh bất thường.',
      'Kiểm tra lại mạch ba phần (mở đầu xác nhận không gian → âm thanh phát sinh → câu chốt cuối) rồi bấm phát để nghe liền mạch.',
    ],
  },
  timeline: {
    title: 'Câu đố 4 — Dựng dòng thời gian',
    levels: [
      'Đối chiếu các mốc giờ xuất hiện trong Chương trình diễn, Đồng hồ sảnh, Nhật ký ánh sáng và lời khai nhân chứng.',
      'Đặt lần lượt từng mốc theo nguồn tương ứng: giấy tờ buổi diễn, nhật ký kỹ thuật và trình tự lời khai sau khi đối chiếu.',
      'Ở mốc cuối, kiểm tra kỹ xem vật chứng hiện có xác nhận trực tiếp hành vi nào và còn thiếu bằng chứng gì trước khi chọn thẻ.',
    ],
  },
  deduction: {
    title: 'Câu đố 5 — Bảng suy luận cuối',
    levels: [
      'Tách riêng những hiện tượng có dấu vết thiết bị vật lý với những chi tiết chưa tìm được nguồn giải thích.',
      'Với từng nhóm nhân vật ở Phần A, đối chiếu các chip vật chứng gắn kèm với ghi chú và tab Lời khai trong Sổ tay.',
      'Ở Phần B, kiểm tra lại từng câu hỏi bằng cách đối chiếu trực tiếp với Dòng thời gian đã khớp, lời khai sửa đổi và vật chứng trong Sổ tay.',
    ],
  },
};

export const INITIAL_REQUIRED_FLAGS = [
  'inspected_clock',
  'talked_to_khoa',
  'found_old_plan',
  'inspected_light_log',
  'solved_light_sequence',
  'found_speaker_wire',
  'confronted_khoa',
  'interviewed_van_again',
  'found_hhoa_letter',
  'opened_hidden_door',
  'entered_echo',
  'found_phuc_tape',
  'found_train_ticket',
  'solved_timeline',
  'submitted_final_deduction',
];

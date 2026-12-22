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
    proves: 'Mốc 00:13 trùng khớp thời điểm mất điện đêm 14 rạng sáng 15/11/2013.',
  },
  {
    id: 'ev_current_plan',
    num: 2,
    name: 'Sơ đồ hiện tại',
    location: 'Quầy vé — Sảnh',
    category: 'Hồ sơ',
    text: 'Mặt bằng hậu trường hiện hành: ghi 12 phòng hóa trang, chiều dài hành lang 12,8 m. Vết khung cũ còn hằn trên quầy vé.',
    proves: 'Bản vẽ hiện hành đã rút ngắn hành lang so với kết cấu gốc.',
  },
  {
    id: 'ev_old_plan',
    num: 3,
    name: 'Bản vẽ cũ',
    location: 'Văn phòng giám đốc',
    category: 'Hồ sơ',
    text: 'Sơ đồ hậu trường — bản lưu 2009. Có 13 phòng hóa trang. Phòng 13 nằm sau phòng 12; cửa mở từ mặt tường gương. Chiều dài hành lang: 16 m.',
    proves: 'Phòng 13 từng tồn tại thật và có độ sâu 3,2 m bị xóa khỏi bản mới.',
  },
  {
    id: 'ev_program',
    num: 4,
    name: 'Chương trình diễn',
    location: 'Hàng ghế 4 — Khán phòng',
    category: 'Sân khấu',
    text: 'Nhà Hát Màn Đen — Đêm diễn cuối. 23:10, Cảnh I. 23:32, Cảnh II. 23:58, hạ màn. Trang cuối bị xé, chỉ còn dòng viết tay: “Không phát cue số 13.” Bên lề ghi nhắc sân khấu: “ánh trăng / cửa mở / còi tàu / cắt toàn bộ”.',
    proves: 'Buổi diễn kết thúc lúc 23:58 và gợi ý thứ tự 4 tín hiệu ánh sáng.',
  },
  {
    id: 'ev_light_log',
    num: 5,
    name: 'Nhật ký ánh sáng',
    location: 'Ngăn bàn điều khiển',
    category: 'Kỹ thuật',
    text: 'Đêm 14 rạng sáng 15/11/2013. 00:13 — mất nguồn chính. 00:17 — tín hiệu cue 13 nhận từ bàn số 2 dù bàn không có nguồn. 00:26 — nguồn trở lại. Không tìm thấy người gửi tín hiệu.',
    proves: 'Có tín hiệu cue 13 bất thường xuất hiện khi toàn bộ nguồn điện đã mất.',
  },
  {
    id: 'ev_timer',
    num: 6,
    name: 'Bộ hẹn giờ',
    location: 'Sau bàn điều khiển',
    category: 'Thiết bị Khoa',
    text: 'Bộ hẹn giờ điện tử nhỏ gắn sau bàn điều khiển. Bề mặt còn dấu tay lau bụi mới, chứng tỏ vừa được sử dụng gần đây.',
    proves: 'Một phần đợt bật đèn gần đây được kích hoạt bằng thiết bị hẹn giờ.',
  },
  {
    id: 'ev_speaker_wire',
    num: 7,
    name: 'Dây loa giấu sau rèm',
    location: 'Rèm trái & hộp đạo cụ',
    category: 'Thiết bị Khoa',
    text: 'Sợi dây điện mới màu đen giấu dọc rèm trái sân khấu, dẫn tới chiếc loa nhỏ nằm trong hộp đạo cụ hậu trường. Phát ra ba tiếng gõ khô, đều, cố định từ một hướng — khác hẳn tiếng vọng lan rộng, không xác định được hướng lúc 00:13.',
    proves: 'Ba tiếng gõ khô, đều, có hướng gần đây là trò dàn dựng hiện tại của người sống; không giải thích được tiếng vọng 00:13.',
  },
  {
    id: 'ev_key_log',
    num: 8,
    name: 'Sổ giao chìa khóa',
    location: 'Tủ hậu trường',
    category: 'Thiết bị Khoa',
    text: 'Các đêm có tiếng gõ giả và dãy đèn đầu tiên tự bật đều trùng ngày Khoa ký mượn chìa khóa khu sân khấu và phòng điều khiển.',
    proves: 'Khoa có mặt và tiếp cận thiết bị trong các lần dàn dựng gần đây.',
  },
  {
    id: 'ev_cast_photo',
    num: 9,
    name: 'Ảnh đội diễn',
    location: 'Phòng hóa trang',
    category: 'Nhân chứng',
    text: 'Bức ảnh chụp sau buổi diễn cuối ngày 14/11/2013. Phúc đứng cạnh một tấm gương có vết nứt hình chéo. Vân vẫn mặc áo diễn đứng sát cánh gà.',
    proves: 'Gương nứt gắn với phòng 13, và Vân còn ở nhà hát sau khi hạ màn.',
  },
  {
    id: 'ev_rehearsal_schedule',
    num: 10,
    name: 'Lịch tập có chữ Vân',
    location: 'Phòng hóa trang',
    category: 'Nhân chứng',
    text: 'Tờ lịch tập đêm 14 rạng sáng 15/11/2013 có chữ ký nháy của Vân bên cạnh mốc giờ 00:10 — sau thời điểm bà khai đã rời nhà hát.',
    proves: 'Mâu thuẫn với lời khai đầu tiên của Vân rằng bà rời đi trước nửa đêm.',
  },
  {
    id: 'ev_hoa_letter',
    num: 11,
    name: 'Thư của Hòa',
    location: 'Tủ hồ sơ — Văn phòng',
    category: 'Che giấu',
    text: 'Gửi bộ phận sửa chữa: xây kín cửa phụ sau phòng hóa trang. Xóa ký hiệu phòng 13 khỏi bản sao sơ đồ mới. Không ghi lý do vào hồ sơ công khai. — Hòa',
    proves: 'Bà Hòa chủ ý che giấu sự tồn tại của phòng 13.',
  },
  {
    id: 'ev_power_check',
    num: 12,
    name: 'Phiếu kiểm tra điện',
    location: 'Phòng điều khiển',
    category: 'Kỹ thuật',
    text: 'Biên bản kiểm tra gần đây xác nhận nguồn điện khu sân khấu đã bị ngắt hoàn toàn, nhưng ánh đèn lúc 00:13 vẫn sáng trong hai giây.',
    proves: 'Hiện tượng lúc 00:13 không dùng nguồn điện thông thường hay bàn điều khiển.',
  },
  {
    id: 'ev_phuc_tape',
    num: 13,
    name: 'Bản ghi âm của Phúc',
    location: 'Phòng 13 (Tiếng vọng)',
    category: 'Phòng 13',
    text: 'Nếu còn ai nghe được, đừng tin sơ đồ mới. Phòng vẫn ở đó. Bạch Liễu… chuyến cuối… có một ghế không có tên.',
    proves: 'Phúc đã ghi âm trong phòng 13 và nhắc tới chuyến tàu cuối đi Ga Bạch Liễu.',
  },
  {
    id: 'ev_train_ticket',
    num: 14,
    name: 'Vé tàu',
    location: 'Dưới bàn ghi âm — Phòng 13',
    category: 'Phòng 13',
    text: 'Vọng Lâm → Bạch Liễu. Ngày 14/11/2013. Chuyến cuối. Ghế 13. Tên hành khách bị cào mất. Ở góc vé khắc thủ công một dấu gồm 13 nét gạch song song — chi tiết chưa giải thích được, chưa đủ căn cứ coi là siêu nhiên.',
    proves: 'Phúc có vé ghế 13 đi Ga Bạch Liễu (dự định rời đi), nhưng chưa chứng minh anh đã soát vé hay lên tàu.',
  },
  {
    id: 'ev_prop_dust',
    num: 15,
    name: 'Dấu bụi trên tủ đạo cụ',
    location: 'Hậu trường',
    category: 'Thiết bị Khoa',
    text: 'Trên nóc tủ đạo cụ có một vệt vuông sạch bụi, cho thấy một thiết bị nhỏ vừa được đặt ở đó rồi lấy đi trong thời gian gần đây.',
    proves: 'Khẳng định có người đặt thiết bị phát tiếng động tại hậu trường.',
  },
  {
    id: 'ev_khoa_note',
    num: 16,
    name: 'Ghi chú của Khoa',
    location: 'Kho hậu trường',
    category: 'Thiết bị Khoa',
    text: 'Tôi biết ba tiếng gõ qua loa là giả. Nếu chỉ kể chuyện Phúc mất tích trước đợt cải tạo, không ai chịu mở lại hồ sơ. Tôi đã chọn lừa người bên lưu trữ để kéo họ vào đây — tôi chấp nhận chịu trách nhiệm việc đó.',
    proves: 'Khoa có động cơ thật (sợ mất dấu vết Phúc khi cải tạo), nhưng chủ động thao túng điều tra viên và vẫn phải chịu trách nhiệm.',
  },
  {
    id: 'ev_seal_record',
    num: 17,
    name: 'Biên bản niêm phong',
    location: 'Tủ hồ sơ — Văn phòng',
    category: 'Che giấu',
    text: 'Biên bản niêm phong khu phụ sau phòng hóa trang ngay sau đêm Phúc mất tích. Có chữ ký trực tiếp của giám đốc Hòa, không kèm lý do an toàn cụ thể — khiến hồ sơ công khai suốt 13 năm bỏ sót rủi ro ở khu vực sắp cải tạo.',
    proves: 'Xác nhận trực tiếp vai trò của Hòa trong việc niêm phong phòng 13 và hệ quả né tránh trách nhiệm an toàn.',
  },
  {
    id: 'ev_chalk_marks',
    num: 18,
    name: 'Vệt phấn trong phòng 13',
    location: 'Phòng 13 (Tiếng vọng)',
    category: 'Phòng 13',
    text: 'Những vệt phấn trắng chạy từ bàn ghi âm về phía cửa sau sân khấu rồi đứt quãng đột ngột giữa hành lang trống — chỉ xuất hiện khi tiếng vọng xảy ra.',
    proves: 'Dấu vết siêu nhiên thay đổi không gian mà thiết bị của Khoa không tạo ra được.',
  },
];

export const EVIDENCE_BY_ID = Object.fromEntries(EVIDENCE.map((item) => [item.id, item]));

export const TAPE_CLIPS = {
  A: {
    id: 'A',
    label: 'Đoạn A',
    text: '“Vân, mọi người ra hết chưa?”',
  },
  B: {
    id: 'B',
    label: 'Đoạn B',
    text: '“Có tiếng ở trong phòng cũ.”',
  },
  C: {
    id: 'C',
    label: 'Đoạn C',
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
  { time: '23:58', expected: 'ev_end_show', note: 'Hạ màn theo chương trình diễn', evidenceIds: ['ev_program'] },
  { time: '00:13', expected: 'ev_blackout', note: 'Đồng hồ sảnh dừng & nhật ký ánh sáng', evidenceIds: ['ev_clock', 'ev_light_log'] },
  { time: '00:17', expected: 'ev_van_hears', note: 'Tín hiệu cue 13 và lời khai của Vân', evidenceIds: ['ev_light_log', 'ev_rehearsal_schedule'] },
  { time: '00:20', expected: 'ev_phuc_enters', note: 'Vân nhìn thấy Phúc bước qua cánh cửa', evidenceIds: ['ev_cast_photo', 'ev_old_plan'] },
  { time: '00:26', expected: 'ev_power_back', note: 'Nguồn trở lại theo nhật ký kỹ thuật', evidenceIds: ['ev_light_log'] },
  { time: 'Sau 00:26', expected: 'ev_unknown', note: 'Điều gì thực sự xảy ra với Phúc?', evidenceIds: ['ev_train_ticket', 'ev_phuc_tape'] },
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
    wrongHint: 'Bộ hẹn giờ sau bàn điều khiển và dây loa giấu sau rèm chỉ ra trò dàn dựng gần đây, không phải tiếng vọng 00:13.',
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
    wrongHint: 'Thư của Hòa yêu cầu xây kín cửa phụ và xóa ký hiệu phòng 13 khỏi sơ đồ mới; bà không biết về vé tàu.',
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
    wrongHint: 'Lịch tập lúc 00:10 và ảnh đội diễn đặt Vân ở nhà hát sau nửa đêm.',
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
    wrongHint: 'Vé tàu và băng ghi âm chỉ chứng minh Phúc định đi Ga Bạch Liễu, không chứng minh anh đã lên tàu.',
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
    wrongHint: 'Vật chứng dây loa và bộ hẹn giờ chỉ ra Khoa.',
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
    wrongHint: 'Biên bản niêm phong có chữ ký Hòa.',
  },
  {
    id: 'q3',
    prompt: '3. Vân có ở lại nhà hát sau nửa đêm không?',
    options: [
      { value: 'yes', label: 'Có' },
      { value: 'no', label: 'Không' },
    ],
    expected: 'yes',
    wrongHint: 'Lịch tập và ảnh đội diễn đặt Vân ở nhà hát sau nửa đêm.',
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
    wrongHint: 'Vé tàu chứng minh Phúc mua vé, không chứng minh anh đã lên tàu.',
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
    wrongHint: 'Đoạn băng và tấm vé có dấu 13 nét gạch đều chỉ tới chuyến cuối đến Ga Bạch Liễu.',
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
    { speaker: 'khoa', text: '“Tôi biết cách bật đèn. Tôi không biết cách làm một căn phòng tự xuất hiện.”' },
  ],
  khoa_confront: [
    { speaker: 'investigator', text: '“Dây loa mới sau rèm, bộ hẹn giờ sau bàn điều khiển và sổ mượn chìa khóa đều dẫn tới bạn.”' },
    { speaker: 'khoa', text: '“Tôi dựng ba tiếng gõ. Tôi bật dãy đèn đầu tiên.”' },
    { speaker: 'khoa', text: '“Tôi sợ tuần tới người ta phá tường, nên muốn ép bên lưu trữ cử người tới. Nếu chỉ nộp báo cáo suông, họ sẽ gạt đi như mọi lần.”' },
    { speaker: 'investigator', text: '“Mục tiêu đó không xóa được việc bạn tự dàn dựng và đánh lạc hướng điều tra viên. Tôi sẽ ghi rõ phần này vào hồ sơ.”' },
    { speaker: 'khoa', text: '“Tôi nhận phần đó. Nhưng còn giọng nói lúc 00:13… tôi đã rút nguồn loa và ngắt điện bàn điều khiển. Đèn vẫn tự bật, còn tiếng vọng không có hướng cố định như cái loa của tôi.”' },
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
      'Vào Khán phòng, nhấp lên Sân khấu để nghe tiếng vọng đầu, rồi kiểm tra Rèm trái và Hàng ghế 4.',
      'Sau khi nói với Khoa và nghe tiếng vọng, nhấp vào Lối cánh gà để Khoa mở cửa Hậu trường.',
    ],
  },
  chapter2: {
    title: 'Chương 2 — Lời khai không khớp',
    levels: [
      'Mở Văn phòng giám đốc và Phòng hóa trang từ Bản đồ hoặc cửa nối.',
      'Hỏi bà Hòa, tìm Bản vẽ cũ cùng Thư niêm phong trong tủ hồ sơ; ở Phòng hóa trang hãy lấy Ảnh đội diễn và Lịch tập của Vân.',
      'Khi đã có lịch tập, gọi điện cho Vân trong văn phòng để mời bà đến nhà hát, rồi hỏi lại Vân về bức ảnh và lịch tập.',
    ],
  },
  light_sequence: {
    title: 'Câu đố 2 — Chuỗi tín hiệu ánh sáng',
    levels: [
      'Tìm thứ tự mô tả trong lời nhắc sân khấu.',
      'Còi tàu chỉ vang sau khi cửa mở.',
      'Trăng, Cửa, Tàu, rồi Tắt đèn.',
    ],
  },
  speaker_trace: {
    title: 'Câu đố 3 — Phân biệt tiếng gõ giả và tiếng vọng thật',
    levels: [
      'So sánh ba tiếng gõ khô, đều đặn từ một phía với tiếng vọng lan rộng không xác định được hướng.',
      'Kiểm tra lần lượt sân khấu, loa tường, dây điện sau rèm trái và hộp đạo cụ ở hậu trường.',
      'Thu đủ dây loa, bộ hẹn giờ và sổ giao chìa khóa, rồi đối chất Khoa ở sảnh hoặc phòng điều khiển.',
    ],
  },
  blueprint: {
    title: 'Câu đố 1 — Căn bản vẽ tìm cửa ẩn',
    levels: [
      'So chiều dài hai hành lang (16 m trên bản cũ và 12,8 m trên bản mới).',
      'Vị trí thiếu dài 3,2 m tương ứng với đúng một căn phòng bị xóa.',
      'Chỉnh tọa độ bản cũ trùng khít 3 mốc (Lối vào, Góc sân khấu, Cầu thang), rồi nhấp vào điểm “Gương” và kiểm tra tường sau gương nứt trong Phòng hóa trang.',
    ],
  },
  echo_room13: {
    title: 'Khám phá tiếng vọng — Phòng 13',
    levels: [
      'Phòng 13 có ba nhịp ánh sáng; bạn có 45 giây mỗi lần bước vào nhưng luôn có thể quay lại từ tấm gương.',
      'Chụp và kiểm tra micro không cắm điện, cuộn băng ghi âm, vé tàu dưới bàn và vệt phấn chạy tới tường trống.',
      'Đảm bảo bạn lấy được cả Cuộn băng của Phúc, Vé tàu và Vệt phấn trước khi hết nhịp; nếu lỡ hết giờ, nhấp lại vào gương để tiếp tục.',
    ],
  },
  tape: {
    title: 'Băng cassette của Phúc',
    levels: [
      'Đọc kỹ nội dung bản chép của ba đoạn A, B, C ngay bên dưới máy phát.',
      'Phúc gọi Vân trước, sau đó nhắc tới tiếng động trong phòng cũ, rồi mới nhắc Bạch Liễu.',
      'Sắp xếp đúng thứ tự A → B → C để nghe rõ câu cuối cùng.',
    ],
  },
  timeline: {
    title: 'Câu đố 4 — Dựng dòng thời gian',
    levels: [
      'Đối chiếu Chương trình diễn (23:58), Đồng hồ/Nhật ký ánh sáng (00:13, 00:26) và lời khai Vân.',
      'Vân nghe Phúc gọi lúc 00:17 và thấy anh bước vào phòng 13 lúc 00:20.',
      'Vị trí cuối (Sau 00:26) phải là “Chưa rõ — Phúc rời nhà hát hay biến mất”, không chọn “Phúc lên tàu”.',
    ],
  },
  deduction: {
    title: 'Câu đố 5 — Bảng suy luận cuối',
    levels: [
      'Nhớ rằng cốt truyện có hai lớp: trò dàn dựng của người sống và hiện tượng 00:13 không giải thích được.',
      'Khoa dựng tiếng gõ/dãy đèn đầu; Hòa bịt phòng 13; Vân ở lại sau nửa đêm; vé tàu chưa chứng minh Phúc lên tàu.',
      'Đáp án 5 câu cuối: Khoa → Hòa → Có → Chưa đủ bằng chứng → Ga Bạch Liễu.',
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

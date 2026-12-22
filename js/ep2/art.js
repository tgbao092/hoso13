// Minh họa 2D cho Tập 2 — Ga Bạch Liễu (ảnh nền PNG + SVG dự phòng offline + 16 vật chứng + chân dung + bản đồ).
import { renderPortraitSvg, renderTally13Svg } from '../art.js';

export const EP2_SCENE_IMAGE_DIR = 'assets/scenes/ep2';

export const EP2_SCENE_ASSET_FILES = [
  'ep2_platform.png',
  'ep2_platform_echo.png',
  'ep2_waiting_room.png',
  'ep2_station_office.png',
  'ep2_signal_box.png',
  'ep2_signal_box_unlocked.png',
  'ep2_echo_car_beat1.png',
  'ep2_echo_car_beat2.png',
  'ep2_echo_car_beat3.png',
];

export function renderEp2PortraitSvg(characterId) {
  const portraits = {
    linh: `
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect width="96" height="96" rx="8" fill="#15202b"/>
        <ellipse cx="48" cy="22" rx="44" ry="24" fill="#8ecae6" opacity="0.14"/>
        <path d="M18 96c4-22 14-30 30-30s26 8 30 30Z" fill="#233745" stroke="#0d141c" stroke-width="2"/>
        <path d="M36 66l12 14 12-14" fill="#d8a25e" opacity="0.55"/>
        <rect x="42" y="54" width="12" height="14" rx="4" fill="#d2ac8d"/>
        <ellipse cx="48" cy="41" rx="14" ry="17" fill="#dcbaa0" stroke="#241a16" stroke-width="1.6"/>
        <path d="M31 44c0-17 8-25 17-25s18 9 18 24c-5-8-10-12-18-12s-12 4-17 13Z" fill="#1c1b20"/>
        <path d="M30 43l-2 22c5-3 8-4 12-4M66 43l2 22c-5-3-8-4-12-4" fill="none" stroke="#1c1b20" stroke-width="5" stroke-linecap="round"/>
        <path d="M39 41h5M52 41h5" stroke="#1f1715" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M43 50h10" stroke="#75433b" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
    tung: `
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect width="96" height="96" rx="8" fill="#1f1b18"/>
        <ellipse cx="48" cy="22" rx="42" ry="22" fill="#e8c589" opacity="0.1"/>
        <path d="M16 96c5-24 14-31 32-31s27 7 32 31Z" fill="#3a332d" stroke="#14110e" stroke-width="2"/>
        <path d="M37 66l11 16 11-16" fill="#c2b39b" opacity="0.65"/>
        <rect x="42" y="54" width="12" height="14" rx="4" fill="#c8a080"/>
        <ellipse cx="48" cy="41" rx="15" ry="18" fill="#cea787" stroke="#261a14" stroke-width="1.6"/>
        <path d="M32 37c0-13 7-20 16-20 10 0 16 7 16 20-4-5-9-8-16-8s-12 3-16 8Z" fill="#4f4d4b"/>
        <path d="M38 41h6M52 41h6" stroke="#241914" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M40 52c4-2 12-2 16 0" stroke="#4d3d35" stroke-width="2" fill="none" stroke-linecap="round"/>
      </svg>`,
    minh: `
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect width="96" height="96" rx="8" fill="#1a1d24"/>
        <ellipse cx="48" cy="22" rx="44" ry="24" fill="#e8c589" opacity="0.12"/>
        <path d="M15 96c5-25 14-31 33-31s28 6 33 31Z" fill="#1d2d3d" stroke="#0c1218" stroke-width="2"/>
        <path d="M40 66l8 16 8-16" fill="#e8c589" opacity="0.45"/>
        <rect x="42" y="55" width="12" height="13" rx="4" fill="#c9a487"/>
        <ellipse cx="48" cy="41" rx="15" ry="18" fill="#d3b095" stroke="#241915" stroke-width="1.6"/>
        <path d="M32 38c1-14 8-21 16-21 9 0 16 7 16 21-4-7-9-10-16-10s-12 3-16 10Z" fill="#a2a6ab"/>
        <rect x="35" y="36" width="11" height="8" rx="2" fill="none" stroke="#d8be90" stroke-width="1.4"/>
        <rect x="50" y="36" width="11" height="8" rx="2" fill="none" stroke="#d8be90" stroke-width="1.4"/>
        <line x1="46" y1="40" x2="50" y2="40" stroke="#d8be90" stroke-width="1.4"/>
        <path d="M43 51h10" stroke="#5f3b32" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
    radio: `
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect width="96" height="96" rx="8" fill="#091521"/>
        <circle cx="48" cy="48" r="34" fill="none" stroke="#8ecae6" stroke-width="1.2" opacity="0.35"/>
        <circle cx="48" cy="48" r="24" fill="none" stroke="#8ecae6" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.6"/>
        <rect x="26" y="34" width="44" height="30" rx="5" fill="#1d2f3c" stroke="#b8e3f5" stroke-width="1.8"/>
        <rect x="31" y="40" width="24" height="10" rx="2" fill="#0a1620" stroke="#8ecae6" stroke-width="1"/>
        <text x="48" y="48" text-anchor="middle" fill="#b8e3f5" font-size="8" font-family="monospace">91.3</text>
        <circle cx="62" cy="49" r="5" fill="#e8c589" opacity="0.8"/>
      </svg>`,
  };
  return portraits[characterId] || renderPortraitSvg(characterId);
}

export function renderEp2EvidenceSvg(evidenceId) {
  const wrap = (inner, bg = '#151922') =>
    `<svg viewBox="0 0 120 84" class="evidence-svg" aria-hidden="true">
      <rect width="120" height="84" rx="6" fill="${bg}"/>
      <rect x="2" y="2" width="116" height="80" rx="5" fill="none" stroke="#5d6b7c" stroke-width="1.2" opacity="0.65"/>
      ${inner}
    </svg>`;

  const map = {
    ev2_phuc_ticket_ref: wrap(`<rect x="14" y="16" width="92" height="52" rx="4" fill="#d9c39b" stroke="#4d3720" stroke-width="1.6"/><text x="50" y="31" text-anchor="middle" font-size="8" fill="#2b1e14" font-weight="bold">VÉ GHẾ 13</text><text x="50" y="42" text-anchor="middle" font-size="7" fill="#7a1f28">MÉP NGUYÊN</text><g transform="translate(18,47) scale(0.55)">${renderTally13Svg(116).replace(/<svg[^>]*>|<\/svg>/g, '')}</g><rect x="88" y="18" width="16" height="48" fill="none" stroke="#5fa87f" stroke-dasharray="3 2" stroke-width="1.4"/>`),
    ev2_station_clock: wrap(`<circle cx="60" cy="42" r="29" fill="#d7d2c6" stroke="#2d3844" stroke-width="4"/><line x1="60" y1="42" x2="60" y2="23" stroke="#182028" stroke-width="2.6"/><line x1="60" y1="42" x2="73" y2="31" stroke="#8ecae6" stroke-width="2.2"/><text x="60" y="61" text-anchor="middle" font-size="10" fill="#182028" font-family="monospace">00:13</text>`),
    ev2_timetable: wrap(`<rect x="18" y="12" width="84" height="60" rx="3" fill="#232c38" stroke="#c8b391" stroke-width="1.5"/><line x1="28" y1="26" x2="92" y2="26" stroke="#e8c589" stroke-width="1.8"/><line x1="28" y1="39" x2="92" y2="39" stroke="#8ecae6" stroke-width="1.4"/><line x1="28" y1="52" x2="80" y2="52" stroke="#d06565" stroke-width="1.6"/><text x="60" y="66" text-anchor="middle" font-size="8" fill="#cbd5e1">NGOÀI LỊCH 2026</text>`),
    ev2_signal_photo: wrap(`<rect x="20" y="12" width="80" height="60" fill="#1d2530" stroke="#8e9aa8" stroke-width="1.5"/><rect x="52" y="18" width="16" height="36" rx="4" fill="#10151c" stroke="#6c7a89"/><circle cx="60" cy="29" r="5" fill="#d06565"/><circle cx="60" cy="44" r="5" fill="#2c3e36"/><line x1="60" y1="54" x2="60" y2="70" stroke="#8e9aa8" stroke-width="4"/><text x="60" y="69" text-anchor="middle" font-size="7" fill="#f3dfc0">S-2 ĐỎ</text>`),
    ev2_punch_register: wrap(`<path d="M22 52L58 34l38 14-8 12-30-10-30 12Z" fill="#6d7885" stroke="#222831" stroke-width="2"/><polygon points="74,22 86,28 78,36" fill="#d06565" stroke="#f3ebdd" stroke-width="1.2"/><text x="60" y="68" text-anchor="middle" font-size="9" fill="#e8c589" font-family="monospace">BL-02</text>`),
    ev2_driver_report: wrap(`<rect x="22" y="12" width="76" height="60" fill="#e6dac4" stroke="#5b4631" stroke-width="1.5"/><text x="60" y="29" text-anchor="middle" font-size="8" fill="#7a1f28" font-weight="bold">BIÊN BẢN TỔ LÁI</text><line x1="32" y1="40" x2="88" y2="40" stroke="#3c2b1c" stroke-width="1.4"/><text x="60" y="56" text-anchor="middle" font-size="9" fill="#1e293b" font-family="monospace">S-2 • 23:54</text>`),
    ev2_shift_sheet: wrap(`<rect x="20" y="12" width="80" height="60" fill="#dfd5c2" stroke="#4d3b2b" stroke-width="1.4"/><line x1="30" y1="26" x2="90" y2="26" stroke="#4d3b2b" stroke-width="1.3"/><line x1="30" y1="38" x2="90" y2="38" stroke="#4d3b2b" stroke-width="1.3"/><text x="60" y="55" text-anchor="middle" font-size="9" fill="#2b1e14" font-family="monospace">00:52 • 12 VÉ</text>`),
    ev2_passenger_ledger: wrap(`<rect x="18" y="12" width="84" height="60" fill="#efe4cd" stroke="#5c422c" stroke-width="1.6"/><line x1="60" y1="12" x2="60" y2="72" stroke="#856545" stroke-width="1.4"/><line x1="26" y1="28" x2="54" y2="28" stroke="#3c2b1c"/><line x1="26" y1="40" x2="54" y2="40" stroke="#3c2b1c"/><rect x="66" y="44" width="30" height="10" fill="#fffaf0" stroke="#d06565" stroke-dasharray="3 2"/><text x="80" y="32" text-anchor="middle" font-size="9" fill="#7a1f28" font-weight="bold">13→12</text><text x="81" y="64" text-anchor="middle" font-size="7" fill="#5c422c">XÓA #13</text>`),
    ev2_switch_key_log: wrap(`<rect x="26" y="14" width="68" height="56" rx="3" fill="#263445" stroke="#c7a576" stroke-width="1.5"/><circle cx="48" cy="40" r="7" fill="none" stroke="#e8c589" stroke-width="2"/><line x1="55" y1="40" x2="80" y2="40" stroke="#e8c589" stroke-width="2"/><line x1="74" y1="40" x2="74" y2="47" stroke="#e8c589" stroke-width="2"/><text x="60" y="62" text-anchor="middle" font-size="8" fill="#d9e4ee">LINH • 3 ĐÊM</text>`),
    ev2_minh_memo: wrap(`<polygon points="22,16 98,13 94,70 18,66" fill="#eee0c2" stroke="#6c5234" stroke-width="1.4"/><line x1="30" y1="30" x2="86" y2="28" stroke="#3c2b1c" stroke-width="1.4"/><line x1="30" y1="42" x2="82" y2="40" stroke="#3c2b1c" stroke-width="1.4"/><text x="60" y="58" text-anchor="middle" font-size="8" fill="#7a1f28">“ĐỪNG NỘP #13”</text>`),
    ev2_grease_gloves: wrap(`<path d="M36 64V36c0-6 8-6 8 0v8l6-12c4-5 10-1 7 5l-5 10h12c5 0 5 8 0 8H50l-6 9Z" fill="#2b3038" stroke="#8e9aa8" stroke-width="1.6"/><circle cx="52" cy="52" r="5" fill="#14110f" opacity="0.85"/><circle cx="44" cy="44" r="3" fill="#14110f" opacity="0.8"/>`),
    ev2_relay_check: wrap(`<rect x="20" y="14" width="80" height="56" fill="#1a2430" stroke="#8ecae6" stroke-width="1.5"/><path d="M58 20l-12 20h10l-4 18 15-24H56Z" fill="#e8c589" stroke="#3c2a1b"/><text x="60" y="66" text-anchor="middle" font-size="7" fill="#b8e3f5">NGẮT ĐIỆN • VẪN SÁNG</text>`),
    ev2_signal_log_2013: wrap(`<rect x="16" y="16" width="88" height="52" fill="#222b36" stroke="#8ecae6" stroke-width="1.5"/><polyline points="24,52 38,52 44,28 58,28 64,52 96,52" fill="none" stroke="#8ecae6" stroke-width="2.2"/><text x="60" y="64" text-anchor="middle" font-size="7" fill="#d9f0fa">RAY 2 • 00:13–00:26</text>`),
    ev2_archive_stub: wrap(`<rect x="16" y="16" width="88" height="52" rx="4" fill="#d9c6a3" stroke="#5c422c" stroke-width="1.6"/><text x="60" y="30" text-anchor="middle" font-size="8" fill="#7a1f28" font-weight="bold">PHIẾU LƯU #13</text><rect x="28" y="36" width="64" height="9" fill="#efe6d6" stroke="#7a6045" stroke-dasharray="2 2"/><g transform="translate(26,48) scale(0.58)">${renderTally13Svg(116).replace(/<svg[^>]*>|<\/svg>/g, '')}</g>`),
    ev2_radio_slip: wrap(`<rect x="14" y="16" width="92" height="52" rx="4" fill="#102533" stroke="#8ecae6" stroke-width="1.8"/><text x="60" y="33" text-anchor="middle" font-size="9" fill="#e8c589" font-weight="bold">ĐÀI KHUYA</text><text x="60" y="47" text-anchor="middle" font-size="11" fill="#b8e3f5" font-family="monospace">FM 91.3</text><g transform="translate(27,51) scale(0.54)">${renderTally13Svg(116).replace(/<svg[^>]*>|<\/svg>/g, '')}</g>`, '#0a1824'),
    ev2_dead_radio: wrap(`<rect x="20" y="20" width="80" height="46" rx="6" fill="#27313d" stroke="#8ecae6" stroke-width="1.8"/><rect x="28" y="28" width="44" height="16" rx="2" fill="#0d1720" stroke="#e8c589"/><line x1="42" y1="28" x2="42" y2="44" stroke="#d06565" stroke-width="2"/><circle cx="84" cy="43" r="8" fill="#1a212a" stroke="#b8e3f5" stroke-width="1.5"/><text x="50" y="59" text-anchor="middle" font-size="7" fill="#cbd5e1">KHÔNG PIN</text>`, '#0d1a26'),
  };
  return map[evidenceId] || wrap(`<circle cx="60" cy="42" r="18" fill="#8ecae6"/>`);
}

export function renderEp2TicketAuditSvg() {
  return `<svg viewBox="0 0 640 164" class="ep2-audit-svg" role="img" aria-label="So sánh mép vé ghế 13 và mẫu kìm BL-02">
    <rect width="640" height="164" rx="10" fill="#0e1620" stroke="#475b70"/>
    <g transform="translate(24,22)">
      <rect width="276" height="120" rx="8" fill="#d9c39b" stroke="#5fa87f" stroke-width="2.5"/>
      <text x="128" y="34" text-anchor="middle" fill="#2a1d17" font-size="16" font-weight="bold">VÉ GHẾ 13 (ẢNH TẬP 1)</text>
      <text x="128" y="58" text-anchor="middle" fill="#7a1f28" font-size="13">Vọng Lâm → Bạch Liễu • Chuyến cuối</text>
      <text x="128" y="82" text-anchor="middle" fill="#2a1d17" font-size="12">Mép phải nguyên vẹn — không vết bấm</text>
      <g transform="translate(22,88) scale(0.8)">${renderTally13Svg(116).replace(/<svg[^>]*>|<\/svg>/g, '')}</g>
      <text x="262" y="66" text-anchor="middle" fill="#1d5b3e" font-size="11" transform="rotate(-90 262 66)">NGUYÊN</text>
    </g>
    <g transform="translate(340,22)">
      <rect width="276" height="120" rx="8" fill="#242e3b" stroke="#8ecae6" stroke-width="2"/>
      <polygon points="276,42 254,58 276,74" fill="#0e1620" stroke="#d06565" stroke-width="2"/>
      <text x="128" y="36" text-anchor="middle" fill="#e8c589" font-size="16" font-weight="bold">MẪU KÌM BL-02</text>
      <text x="128" y="62" text-anchor="middle" fill="#b8e3f5" font-size="13">Lỗ cắt tam giác khuyết lệch 2 mm</text>
      <text x="128" y="88" text-anchor="middle" fill="#cbd5e1" font-size="12">12/12 cuống vé đêm 14/11/2013 đều có</text>
    </g>
  </svg>`;
}

export function getEp2SceneImageSpec(sceneId, state = {}) {
  const f = state.flags || {};
  const echoMode = Boolean(state.echoActive) || (sceneId === 'station_platform' && f.opened_echo_car);

  switch (sceneId) {
    case 'station_platform':
      return {
        src: `${EP2_SCENE_IMAGE_DIR}/${f.opened_echo_car ? 'ep2_platform_echo.png' : 'ep2_platform.png'}`,
        alt: f.opened_echo_car ? 'Sân ga Bạch Liễu — bóng toa tàu cuối trên ray số 2' : 'Sân ga Bạch Liễu',
        echoMode: Boolean(f.opened_echo_car),
      };
    case 'waiting_room':
      return {
        src: `${EP2_SCENE_IMAGE_DIR}/ep2_waiting_room.png`,
        alt: 'Phòng chờ và Quầy vé Ga Bạch Liễu',
        echoMode: false,
      };
    case 'station_office':
      return {
        src: `${EP2_SCENE_IMAGE_DIR}/ep2_station_office.png`,
        alt: 'Phòng trực ga Bạch Liễu',
        echoMode: false,
      };
    case 'signal_box':
      return {
        src: `${EP2_SCENE_IMAGE_DIR}/${f.solved_signal_circuit ? 'ep2_signal_box_unlocked.png' : 'ep2_signal_box.png'}`,
        alt: f.solved_signal_circuit ? 'Trạm gác ghi — mạch tín hiệu sáng & hộc thép đã mở' : 'Trạm gác ghi và Kho lưu phiếu',
        echoMode: false,
      };
    case 'echo_car': {
      const beat = Math.min(3, Math.max(1, Number(state.echoBeat) || 1));
      const altByBeat = {
        1: 'Toa tàu cuối trong tiếng vọng 00:13 — nhịp 1/3: cửa toa bên trái hé mở',
        2: 'Toa tàu cuối trong tiếng vọng 00:13 — nhịp 2/3: bóng quay lưng thoáng hiện ngoài cửa sổ',
        3: 'Toa tàu cuối trong tiếng vọng 00:13 — nhịp 3/3: cửa lối ra đã biến mất',
      };
      return {
        src: `${EP2_SCENE_IMAGE_DIR}/ep2_echo_car_beat${beat}.png`,
        alt: altByBeat[beat],
        echoMode: true,
        beat,
      };
    }
    default:
      return null;
  }
}

export function renderEp2SceneSvg(sceneId, state = {}) {
  const spec = getEp2SceneImageSpec(sceneId, state);
  if (!spec) return renderEp2LegacySceneSvg(sceneId, state);
  const beatCls = spec.beat ? ` echo-beat-${spec.beat}` : '';
  return `<div class="scene-backdrop${spec.echoMode ? ' is-echo' : ''}${beatCls}" data-scene="${sceneId}">
    <img class="scene-img" src="${spec.src}" alt="${spec.alt}" draggable="false" />
  </div>`;
}

// Bộ SVG dự phòng 100% offline cho 5 khu vực & 4 biến thể (không đặt chữ UI lên nền).
export function renderEp2LegacySceneSvg(sceneId, state = {}) {
  const f = state.flags || {};

  switch (sceneId) {
    case 'station_platform': {
      const echoOpen = Boolean(f.opened_echo_car);
      return `<svg viewBox="0 0 1000 562" class="scene-svg" role="img" aria-label="Sân ga Bạch Liễu">
        <defs><linearGradient id="skyP" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#09101a"/><stop offset="100%" stop-color="#192836"/></linearGradient></defs>
        <rect width="1000" height="562" fill="url(#skyP)"/>
        <rect x="0" y="388" width="1000" height="174" fill="#231c1a"/>
        <rect x="60" y="96" width="660" height="22" fill="#2b211e" stroke="#110d0b" stroke-width="3"/>
        <line x1="150" y1="118" x2="150" y2="388" stroke="#3c3029" stroke-width="12"/>
        <line x1="590" y1="118" x2="590" y2="388" stroke="#3c3029" stroke-width="12"/>
        <circle cx="495" cy="145" r="42" fill="#d9d2c4" stroke="#5e4b38" stroke-width="6"/>
        <line x1="495" y1="145" x2="495" y2="118" stroke="#1b1411" stroke-width="4"/>
        <line x1="495" y1="145" x2="514" y2="132" stroke="#8ecae6" stroke-width="3"/>
        <rect x="82" y="132" width="18" height="256" fill="#2f353d"/>
        <circle cx="91" cy="158" r="12" fill="#d06565"/>
        <rect x="605" y="196" width="142" height="128" fill="#2c241f" stroke="#7d6448" stroke-width="3"/>
        <rect x="196" y="404" width="210" height="36" fill="#4f3827" stroke="#1d140e" stroke-width="3"/>
        <rect x="260" y="368" width="64" height="40" rx="4" fill="#3a2319" stroke="#c7a576" stroke-width="2"/>
        <g transform="translate(220,210)">
          <path d="M18 180c6-56 20-80 42-80s36 24 42 80Z" fill="#233745" stroke="#0d141c" stroke-width="3"/>
          <ellipse cx="60" cy="70" rx="20" ry="23" fill="#dcbaa0" stroke="#241a16" stroke-width="2"/>
          <circle cx="88" cy="128" r="10" fill="#e8c589" opacity="0.75"/>
        </g>
        <path d="M760 390L1000 320V562H760Z" fill="${echoOpen ? '#0e283a' : '#111924'}"/>
        ${echoOpen ? `<rect x="795" y="210" width="165" height="190" rx="18" fill="#173448" stroke="#8ecae6" stroke-width="3" opacity="0.82"/><circle cx="878" cy="306" r="24" fill="#b8e3f5" opacity="0.45"/>` : ''}
      </svg>`;
    }
    case 'waiting_room':
      return `<svg viewBox="0 0 1000 562" class="scene-svg" role="img" aria-label="Phòng chờ và Quầy vé">
        <rect width="1000" height="562" fill="#1a1514"/>
        <rect x="0" y="392" width="1000" height="170" fill="#2c1f19"/>
        <rect x="72" y="138" width="132" height="174" fill="#132230" stroke="#6c5236" stroke-width="5"/>
        <rect x="86" y="328" width="96" height="90" fill="#4f3524" stroke="#c7a576" stroke-width="2.5"/>
        <rect x="355" y="138" width="380" height="260" fill="#3a271c" stroke="#a08056" stroke-width="4"/>
        <rect x="405" y="182" width="280" height="122" fill="#141920" stroke="#8e7a63" stroke-width="3"/>
        <g transform="translate(486,184)">
          <path d="M18 120c5-36 18-50 38-50s34 14 38 50Z" fill="#3a332d"/>
          <ellipse cx="56" cy="48" rx="18" ry="20" fill="#cea787"/>
        </g>
        ${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="${445 + i * 40}" y1="182" x2="${445 + i * 40}" y2="304" stroke="#1f1814" stroke-width="5"/>`).join('')}
        <rect x="488" y="314" width="110" height="28" fill="#5e6873" stroke="#1b1f24" stroke-width="2"/>
        <rect x="782" y="168" width="146" height="190" fill="#473326" stroke="#a08056" stroke-width="3"/>
        <rect x="802" y="190" width="48" height="60" fill="#e6d6b8"/>
        <rect x="864" y="210" width="44" height="54" fill="#d9c6a3"/>
      </svg>`;
    case 'station_office':
      return `<svg viewBox="0 0 1000 562" class="scene-svg" role="img" aria-label="Phòng trực ga">
        <rect width="1000" height="562" fill="#1a181c"/>
        <rect x="0" y="394" width="1000" height="168" fill="#2c1f18"/>
        <rect x="74" y="128" width="188" height="266" fill="#3b281c" stroke="#1a110b" stroke-width="4"/>
        <rect x="92" y="150" width="152" height="68" fill="#4f3626" stroke="#856545" stroke-width="2"/>
        <rect x="782" y="136" width="140" height="190" fill="#30241e" stroke="#a08056" stroke-width="3"/>
        ${[0, 1, 2, 3].map((i) => `<circle cx="${814 + i * 26}" cy="200" r="6" fill="#e8c589"/>`).join('')}
        <g transform="translate(458,158)">
          <path d="M16 154c6-48 20-68 42-68s36 20 42 68Z" fill="#1d2d3d"/>
          <ellipse cx="58" cy="60" rx="20" ry="22" fill="#d3b095"/>
        </g>
        <rect x="304" y="314" width="430" height="128" fill="#472d1f" stroke="#1a110b" stroke-width="4"/>
        <rect x="348" y="326" width="128" height="52" fill="#e8dac0" stroke="#5c422c" stroke-width="2"/>
        <circle cx="626" cy="306" r="24" fill="#e8c589" opacity="0.6"/>
      </svg>`;
    case 'signal_box': {
      const unlocked = Boolean(f.solved_signal_circuit);
      return `<svg viewBox="0 0 1000 562" class="scene-svg" role="img" aria-label="Trạm gác ghi">
        <rect width="1000" height="562" fill="#131a24"/>
        <rect x="110" y="64" width="780" height="192" fill="#0d1722" stroke="#475869" stroke-width="6"/>
        <rect x="0" y="352" width="1000" height="210" fill="#231c18"/>
        ${[0, 1, 2, 3].map((i) => `<line x1="${120 + i * 36}" y1="250" x2="${132 + i * 36}" y2="420" stroke="${i === 1 ? '#d06565' : '#6c7a89'}" stroke-width="10"/>`).join('')}
        <ellipse cx="204" cy="402" rx="34" ry="18" fill="#2b3038" stroke="#9ea6b3" stroke-width="2"/>
        <rect x="366" y="266" width="286" height="122" rx="8" fill="#1f2833" stroke="#8ecae6" stroke-width="2.5"/>
        ${[0, 1, 2, 3].map((i) => `<circle cx="${420 + i * 58}" cy="316" r="12" fill="${unlocked ? (i % 2 === 0 ? '#5fa87f' : '#e8c589') : '#2e3844'}" stroke="#a0b0bf" stroke-width="2"/>`).join('')}
        <rect x="424" y="400" width="170" height="${unlocked ? 74 : 58}" fill="${unlocked ? '#473628' : '#242b35'}" stroke="#c7a576" stroke-width="2.5"/>
        <rect x="760" y="206" width="160" height="216" fill="#2a333f" stroke="#7d8a9a" stroke-width="3"/>
      </svg>`;
    }
    case 'echo_car': {
      const beat = Math.min(3, Math.max(1, Number(state.echoBeat) || 1));
      return `<svg viewBox="0 0 1000 562" class="scene-svg" role="img" aria-label="Toa tàu cuối tiếng vọng 00:13">
        <rect width="1000" height="562" fill="${beat === 3 ? '#060e17' : '#0a1824'}"/>
        <rect x="0" y="392" width="1000" height="170" fill="#132635"/>
        ${beat < 3
          ? `<rect x="58" y="106" width="142" height="286" fill="#1a3b52" stroke="#8ecae6" stroke-width="3"/>`
          : `<rect x="58" y="106" width="142" height="286" fill="#0d1b26" stroke="#2f4f66" stroke-width="2" stroke-dasharray="6 6"/>`}
        <rect x="366" y="114" width="290" height="168" rx="8" fill="#143247" stroke="#8ecae6" stroke-width="3"/>
        ${beat === 2 ? `<g opacity="0.72"><ellipse cx="512" cy="186" rx="22" ry="26" fill="#09121a"/><path d="M472 282c8-50 20-70 40-70s32 20 40 70Z" fill="#09121a"/></g>` : ''}
        <rect x="448" y="328" width="286" height="90" fill="#223645" stroke="#8ecae6" stroke-width="2"/>
        <rect x="518" y="294" width="74" height="40" rx="4" fill="#27313d" stroke="#e8c589" stroke-width="2"/>
        <rect x="598" y="406" width="66" height="26" rx="3" fill="#d9c39b" stroke="#5c422c" stroke-width="1.8"/>
      </svg>`;
    }
    default:
      return '';
  }
}

export function renderEp2MapSvg(unlockedMap, currentSceneId, hasRadioSlip) {
  const nodes = [
    { id: 'waiting_room', label: 'Phòng chờ & Quầy vé', x: 70, y: 240, w: 195, h: 72 },
    { id: 'station_platform', label: 'Sân ga Bạch Liễu', x: 340, y: 240, w: 205, h: 72 },
    { id: 'station_office', label: 'Phòng trực ga', x: 340, y: 100, w: 205, h: 72 },
    { id: 'signal_box', label: 'Trạm gác ghi', x: 630, y: 100, w: 195, h: 72 },
    { id: 'echo_car', label: 'Toa tàu 00:13', x: 630, y: 240, w: 195, h: 72 },
  ];

  const links = [
    [265, 276, 340, 276],
    [442, 172, 442, 240],
    [545, 136, 630, 136],
    [545, 276, 630, 276],
    [680, 172, 500, 240],
  ];

  const linesSvg = links
    .map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#7f93a8" stroke-width="3" stroke-dasharray="6 4"/>`)
    .join('');

  const nodesSvg = nodes
    .map((n) => {
      const open = Boolean(unlockedMap[n.id]);
      const active = currentSceneId === n.id;
      const fill = active ? '#1e4b63' : open ? '#223140' : '#12151c';
      const stroke = active ? '#e8c589' : open ? '#8ecae6' : '#3a404a';
      const textFill = open ? '#f3ebdd' : '#7b828e';
      return `<g class="map-node ${open ? 'unlocked' : 'locked'}" data-scene="${n.id}" tabindex="0" role="button" aria-label="${n.label}">
        <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${active ? 3.5 : 2}"/>
        <text x="${n.x + n.w / 2}" y="${n.y + 41}" text-anchor="middle" fill="${textFill}" font-size="14" font-weight="${active ? 'bold' : 'normal'}">${n.label}</text>
      </g>`;
    })
    .join('');

  const hookBadge = hasRadioSlip
    ? `<g transform="translate(70,358)">
        <rect width="320" height="62" rx="8" fill="#102533" stroke="#8ecae6" stroke-width="2"/>
        <text x="160" y="26" text-anchor="middle" fill="#b8e3f5" font-size="13" font-weight="bold">Đường nối Tập 3: Đài Khuya</text>
        <text x="160" y="48" text-anchor="middle" fill="#e8c589" font-size="12">Tần số FM 91.3 • Kênh Đêm</text>
      </g>`
    : '';

  return `<svg viewBox="0 0 920 450" class="map-svg" role="img" aria-label="Bản đồ Ga Bạch Liễu">
    <rect width="920" height="450" rx="10" fill="#0c141d"/>
    <text x="34" y="44" fill="#8ecae6" font-size="20" font-family="'Segoe UI', system-ui, sans-serif" font-weight="700">Bản đồ Ga Bạch Liễu</text>
    ${linesSvg}
    ${nodesSvg}
    ${hookBadge}
  </svg>`;
}

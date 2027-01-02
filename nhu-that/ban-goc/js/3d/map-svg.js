// Dựng mặt bằng SVG & nội dung modal Bản đồ Nhà Hát Màn Đen (tách từ js/main-3d.js).
import { SCENES, SCENE_ORDER } from '../data.js';
import { isSceneUnlocked } from '../state.js';
import { isDoorUnlocked } from './doors.js';

export function renderTheaterFloorplanSvg(
  curState,
  currentRoomId,
  { canUnlockAuditoriumDoor } = {}
) {
  const revealRoom13 = Boolean(curState.flags.opened_hidden_door || curState.flags.entered_echo);
  const fontSans = "'Segoe UI', system-ui, -apple-system, sans-serif";
  const lockGlyph = (cx, cy, { size = 1, badge = false, color = '#e07a7a' } = {}) => {
    const s = size;
    return `<g transform="translate(${cx},${cy}) scale(${s})">
        ${badge ? '<circle cx="0" cy="0" r="8.5" fill="#241215" stroke="#b9565a" stroke-width="1.4"/>' : ''}
        <path d="M-3 -1v-2.2a3 3 0 0 1 6 0V-1" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>
        <rect x="-4.4" y="-1" width="8.8" height="6.4" rx="1.2" fill="${color}"/>
      </g>`;
  };

  const drawRoomBox = ({
    id,
    x,
    y,
    w,
    h,
    title,
    sub = '',
    dashed = false,
    currentFill = '#5b1a23',
    openFill = '#1d2633',
    lockFill = 'url(#u1-locked-hatch)',
    showCornerLock = true,
  }) => {
    const unlocked = isSceneUnlocked(curState, id);
    const isCurrent = id === currentRoomId;
    const fill = isCurrent ? currentFill : unlocked ? openFill : lockFill;
    const stroke = isCurrent ? '#f0cf88' : dashed ? '#8ecae6' : unlocked ? '#7693ab' : '#404856';
    const sw = isCurrent ? 2.8 : dashed ? 2 : 1.6;
    const dashAttr = dashed ? ' stroke-dasharray="6 4"' : '';
    const textFill = unlocked || isCurrent ? '#f5efe4' : '#B8B3A8';
    const subFill = isCurrent ? '#f2d8a2' : unlocked ? '#a9c1d4' : '#B8B3A8';
    const cx = x + w / 2;

    let titleY = y + h / 2 + (sub ? -3 : 4);
    let subY = titleY + 16;
    let pillSvg = '';
    if (isCurrent) {
      if (h <= 72) {
        titleY = y + (sub ? 22 : 26);
        subY = y + 36;
        const pillW = Math.min(w - 14, 78);
        pillSvg = `<rect x="${cx - pillW / 2}" y="${y + h - 22}" width="${pillW}" height="15" rx="7.5" fill="#f0cf88"/>
            <text x="${cx}" y="${y + h - 11.2}" text-anchor="middle" font-size="8.2" font-weight="700" fill="#1a110b" letter-spacing="0.4" font-family="${fontSans}">ĐANG ĐỨNG</text>`;
      } else {
        titleY = y + h / 2 - (sub ? 11 : 4);
        subY = titleY + 16;
        const pillY = sub ? subY + 9 : titleY + 10;
        pillSvg = `<rect x="${cx - 41}" y="${pillY}" width="82" height="17" rx="8.5" fill="#f0cf88"/>
            <text x="${cx}" y="${pillY + 11.6}" text-anchor="middle" font-size="8.6" font-weight="700" fill="#1a110b" letter-spacing="0.4" font-family="${fontSans}">ĐANG ĐỨNG</text>`;
      }
    }

    const cornerLock =
      !unlocked && showCornerLock
        ? lockGlyph(x + w - 13, y + 13, { size: 0.85, color: '#B8B3A8' })
        : '';

    const subSvg = sub
      ? `<text x="${cx}" y="${subY}" text-anchor="middle" font-size="${h <= 72 ? 9.5 : 10.5}" fill="${subFill}" font-family="${fontSans}">${sub}</text>`
      : '';

    return `<g data-room-id="${id}">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dashAttr}/>
        ${isCurrent ? `<circle cx="${x + 12}" cy="${y + 12}" r="3.5" fill="#f0cf88"/>` : ''}
        <text x="${cx}" y="${titleY}" text-anchor="middle" font-size="${h <= 72 ? 12.2 : 13.2}" font-weight="700" fill="${textFill}" font-family="${fontSans}">${title}</text>
        ${subSvg}
        ${pillSvg}
        ${cornerLock}
      </g>`;
  };

  const drawDoorLink = (
    x1,
    y1,
    x2,
    y2,
    unlocked,
    { label = '', labelX = 0, labelY = 0, align = 'middle' } = {}
  ) => {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const stroke = unlocked ? '#77b892' : '#8a4a4e';
    const dash = unlocked ? '' : ' stroke-dasharray="3 3"';
    const line = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${unlocked ? 3.5 : 2.2}"${dash}/>`;
    const marker = unlocked
      ? `<circle cx="${mx}" cy="${my}" r="4.2" fill="#182b22" stroke="#77b892" stroke-width="1.8"/>`
      : lockGlyph(mx, my, { size: 0.78, badge: true, color: '#e69090' });
    const labelSvg = label
      ? `<text x="${labelX}" y="${labelY}" text-anchor="${align}" font-size="9.5" fill="${unlocked ? '#a9d5bc' : '#c69898'}" font-family="${fontSans}">${label}</text>`
      : '';
    return line + marker + labelSvg;
  };

  const audDoorOpen =
    typeof canUnlockAuditoriumDoor === 'function'
      ? Boolean(canUnlockAuditoriumDoor(curState))
      : isDoorUnlocked('door_foyer_to_aud', curState);
  const officeOpen = isDoorUnlocked('door_foyer_to_office', curState);
  const bsOpen = isDoorUnlocked('door_aud_to_bs', curState);
  const audBoothOpen = isDoorUnlocked('door_aud_to_booth', curState);
  const bsBoothOpen = isDoorUnlocked('door_bs_to_booth', curState);
  const bsDressingOpen = isDoorUnlocked('door_bs_to_dressing', curState);
  const officeDressingOpen = isDoorUnlocked('door_office_to_dressing', curState);
  const r13DoorOpen = isDoorUnlocked('door_dressing_to_room13', curState);

  // 12 ô vạch tượng trưng cho 12 phòng hóa trang dọc hành lang 12,8 m
  const cubicleTicks = Array.from({ length: 12 }, (_, i) => {
    const tx = 432 + i * 20.5;
    return `<line x1="${tx.toFixed(1)}" y1="80" x2="${tx.toFixed(1)}" y2="87" stroke="#5b7287" stroke-width="1.4"/>`;
  }).join('');

  const dimBrackets = revealRoom13
    ? `<g font-family="${fontSans}" font-weight="700" text-anchor="middle">
          <line x1="418" y1="36" x2="782" y2="36" stroke="#8ecae6" stroke-width="1.6"/>
          <line x1="418" y1="30" x2="418" y2="42" stroke="#8ecae6" stroke-width="1.6"/>
          <line x1="782" y1="30" x2="782" y2="42" stroke="#8ecae6" stroke-width="1.6"/>
          <rect x="548" y="25" width="104" height="19" rx="4" fill="#0c1017"/>
          <text x="600" y="39" font-size="11.5" fill="#b8e3f5">Tổng 16,0 m</text>

          <line x1="418" y1="64" x2="674" y2="64" stroke="#b69f78" stroke-width="1.4"/>
          <line x1="418" y1="59" x2="418" y2="69" stroke="#b69f78" stroke-width="1.4"/>
          <line x1="674" y1="59" x2="674" y2="69" stroke="#b69f78" stroke-width="1.4"/>
          <rect x="518" y="54" width="56" height="17" rx="3" fill="#0c1017"/>
          <text x="546" y="66.5" font-size="10.5" fill="#e8c589">12,8 m</text>

          <line x1="686" y1="64" x2="782" y2="64" stroke="#8ecae6" stroke-width="1.4" stroke-dasharray="4 3"/>
          <line x1="686" y1="59" x2="686" y2="69" stroke="#8ecae6" stroke-width="1.4"/>
          <line x1="782" y1="59" x2="782" y2="69" stroke="#8ecae6" stroke-width="1.4"/>
          <rect x="712" y="54" width="44" height="17" rx="3" fill="#0c1017"/>
          <text x="734" y="66.5" font-size="10.5" fill="#8ecae6">3,2 m</text>
        </g>`
    : `<g font-family="${fontSans}" font-weight="700" text-anchor="middle">
          <line x1="418" y1="60" x2="674" y2="60" stroke="#b69f78" stroke-width="1.5"/>
          <line x1="418" y1="54" x2="418" y2="66" stroke="#b69f78" stroke-width="1.5"/>
          <line x1="674" y1="54" x2="674" y2="66" stroke="#b69f78" stroke-width="1.5"/>
          <rect x="514" y="50" width="64" height="18" rx="3" fill="#0c1017"/>
          <text x="546" y="63" font-size="11" fill="#e8c589">12,8 m</text>
        </g>`;

  const room13Svg = revealRoom13
    ? `${drawDoorLink(674, 115, 686, 115, r13DoorOpen, { label: 'Gương nứt', labelX: 680, labelY: 168, align: 'middle' })}
        ${drawRoomBox({
          id: 'room13',
          x: 686,
          y: 80,
          w: 96,
          h: 70,
          title: 'Phòng 13',
          sub: '3,2 m',
          dashed: true,
          currentFill: '#12364a',
          openFill: '#0e2432',
        })}
        <line x1="786" y1="84" x2="786" y2="146" stroke="#5f94ad" stroke-width="2" stroke-dasharray="3 3"/>`
    : `<line x1="678" y1="84" x2="678" y2="146" stroke="#62574c" stroke-width="3"/>`;

  const extBadge = curState.flags.found_train_ticket
    ? `<g transform="translate(36,376)">
          <rect width="172" height="30" rx="6" fill="#0f2533" stroke="#8ecae6" stroke-width="1.5"/>
          <text x="86" y="19" text-anchor="middle" font-size="10.2" font-weight="600" fill="#c2e8f8" font-family="${fontSans}">Hướng Ga Bạch Liễu →</text>
        </g>`
    : '';

  const extActive = currentRoomId === 'exterior';
  const extSvg = `<g data-room-id="exterior">
      <line x1="302" y1="368" x2="302" y2="383" stroke="#77b892" stroke-width="3"/>
      <polygon points="302,368 297,375 307,375" fill="#77b892"/>
      <rect x="234" y="383" width="136" height="27" rx="5" fill="${extActive ? '#5b1a23' : '#1b222c'}" stroke="${extActive ? '#f0cf88' : '#7693ab'}" stroke-width="${extActive ? 2.4 : 1.5}"/>
      <text x="302" y="400.5" text-anchor="middle" font-size="10.8" font-weight="600" fill="#f1eadc" font-family="${fontSans}">Ngoài phố (Lối vào)</text>
    </g>`;

  // Cửa đôi đỏ nổi bật nối Sảnh <-> Khán phòng
  const doubleRedDoorSvg = `<g>
      <rect x="284" y="284" width="36" height="22" fill="#180b0d"/>
      <rect x="285" y="291" width="16" height="8" rx="1.5" fill="#9e2d38" stroke="#e8c589" stroke-width="1.2"/>
      <rect x="303" y="291" width="16" height="8" rx="1.5" fill="#9e2d38" stroke="#e8c589" stroke-width="1.2"/>
      ${audDoorOpen ? '' : lockGlyph(302, 295, { size: 0.72, badge: true, color: '#f0a2a2' })}
      <text x="274" y="298.5" text-anchor="end" font-size="9.5" font-weight="600" fill="#e6b8a2" font-family="${fontSans}">Cửa đôi đỏ</text>
    </g>`;

  const mapAria = revealRoom13
    ? 'Mặt bằng Nhà Hát Màn Đen gồm Phòng 13 nét đứt sau Phòng hóa trang'
    : 'Mặt bằng Nhà Hát Màn Đen';

  return `<svg viewBox="0 0 820 420" class="u1-map-svg" role="img" aria-label="${mapAria}">
      <defs>
        <pattern id="u1-locked-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" fill="#12151c"/>
          <line x1="0" y1="0" x2="0" y2="8" stroke="#1e232d" stroke-width="3"/>
        </pattern>
      </defs>
      <rect width="820" height="420" rx="8" fill="#0c1017"/>
      <g opacity="0.16" stroke="#4f6073" stroke-width="0.6">
        <line x1="20" y1="150" x2="800" y2="150"/>
        <line x1="20" y1="284" x2="800" y2="284"/>
      </g>

      <!-- La bàn hướng Bắc -->
      <g transform="translate(54,40)" font-family="${fontSans}">
        <circle cx="0" cy="0" r="19" fill="#121721" stroke="#4c5d70" stroke-width="1.2"/>
        <polygon points="0,-13 -4.5,-2 4.5,-2" fill="#e8c589"/>
        <line x1="0" y1="-2" x2="0" y2="9" stroke="#7d8da0" stroke-width="1.6"/>
        <text x="0" y="-23" text-anchor="middle" font-size="9.5" font-weight="700" fill="#e8c589">B</text>
        <text x="30" y="3" text-anchor="start" font-size="9.5" fill="#9fb0c2">Mặt bằng</text>
      </g>

      <!-- Góc nhìn từ ô kính Phòng điều khiển xuống Khán phòng -->
      <polygon points="182,190 212,174 212,240 182,226" fill="rgba(142, 202, 230, 0.08)" stroke="#5b8aa3" stroke-width="1" stroke-dasharray="3 3"/>

      <!-- Cánh nối cửa -->
      ${drawDoorLink(182, 138, 212, 138, bsBoothOpen)}
      ${drawDoorLink(182, 222, 212, 222, audBoothOpen)}
      ${drawDoorLink(302, 150, 302, 168, bsOpen, { label: 'Cánh gà', labelX: 316, labelY: 162, align: 'start' })}
      ${drawDoorLink(392, 115, 418, 115, bsDressingOpen)}
      ${drawDoorLink(468, 150, 468, 188, officeDressingOpen)}
      ${drawDoorLink(468, 284, 468, 306, officeOpen)}
      ${doubleRedDoorSvg}

      <!-- Khối phòng chính -->
      ${drawRoomBox({ id: 'booth', x: 36, y: 126, w: 146, h: 124, title: 'Phòng điều khiển', sub: 'Tầng lửng • Ô kính' })}
      ${drawRoomBox({ id: 'backstage', x: 212, y: 80, w: 180, h: 70, title: 'Hậu trường' })}
      ${drawRoomBox({ id: 'auditorium', x: 212, y: 168, w: 180, h: 116, title: 'Khán phòng' })}
      <!-- Sân khấu & dãy ghế mờ trong Khán phòng -->
      <rect x="234" y="175" width="136" height="16" rx="2" fill="rgba(232, 197, 137, 0.08)" stroke="rgba(232, 197, 137, 0.3)" stroke-width="1"/>
      <text x="302" y="186.5" text-anchor="middle" font-size="8.6" fill="#d4b986" font-family="${fontSans}">Sân khấu</text>
      <g fill="none" stroke="rgba(182, 158, 148, 0.25)" stroke-width="1.3">
        <path d="M242 260 Q302 271 362 260"/>
        <path d="M234 270 Q302 281 370 270"/>
      </g>

      ${drawRoomBox({ id: 'foyer', x: 212, y: 306, w: 292, h: 62, title: 'Sảnh', sub: currentRoomId === 'foyer' ? '' : 'Quầy vé • Đồng hồ 00:13' })}
      ${drawRoomBox({ id: 'office', x: 418, y: 188, w: 140, h: 96, title: 'Văn phòng', sub: 'Giám đốc' })}
      ${drawRoomBox({ id: 'dressing', x: 418, y: 80, w: 256, h: 70, title: 'Phòng hóa trang', sub: currentRoomId === 'dressing' ? '' : '12 phòng • 12,8 m' })}
      ${cubicleTicks}

      ${room13Svg}
      ${dimBrackets}
      ${extSvg}
      ${extBadge}
    </svg>`;
}

export function createMapModalBody(
  curState,
  currentRoomId,
  { canUnlockAuditoriumDoor, onClose } = {}
) {
  const revealRoom13 = Boolean(curState.flags.opened_hidden_door || curState.flags.entered_echo);
  const totalVisible = revealRoom13 ? SCENE_ORDER.length : SCENE_ORDER.length - 1;
  const unlockedVisible = SCENE_ORDER.filter(
    (id) => (id !== 'room13' || revealRoom13) && isSceneUnlocked(curState, id)
  ).length;
  const currentName = SCENES[currentRoomId]?.name || 'Sảnh';

  const body = document.createElement('div');
  body.className = 'u1-map-modal';

  const head = document.createElement('div');
  head.className = 'u1-map-head';
  const locSpan = document.createElement('span');
  locSpan.append(
    document.createTextNode('Đang ở: '),
    Object.assign(document.createElement('strong'), { textContent: currentName })
  );
  const countSpan = document.createElement('span');
  countSpan.textContent = `Đã mở: ${unlockedVisible}/${totalVisible} khu vực`;
  head.append(locSpan, countSpan);
  body.appendChild(head);

  const svgWrap = document.createElement('div');
  svgWrap.className = 'u1-map-svg-wrap';
  svgWrap.innerHTML = renderTheaterFloorplanSvg(curState, currentRoomId, {
    canUnlockAuditoriumDoor,
  });
  body.appendChild(svgWrap);

  const legend = document.createElement('div');
  legend.className = 'u1-map-legend';
  const legendItems = [
    [
      '<svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true"><rect x="1" y="1" width="16" height="12" rx="3" fill="#5b1a23" stroke="#f0cf88" stroke-width="2"/></svg>',
      'Đang đứng',
    ],
    [
      '<svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true"><rect x="1" y="1" width="16" height="12" rx="3" fill="#1d2633" stroke="#7693ab" stroke-width="1.6"/></svg>',
      'Đã mở',
    ],
    [
      '<svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true"><rect x="1" y="1" width="16" height="12" rx="3" fill="#12151c" stroke="#404856" stroke-width="1.6"/></svg>',
      'Đang khóa',
    ],
    [
      '<svg viewBox="0 0 16 14" width="16" height="14" aria-hidden="true"><line x1="1" y1="7" x2="15" y2="7" stroke="#77b892" stroke-width="2.6"/><circle cx="8" cy="7" r="3.4" fill="#182b22" stroke="#77b892" stroke-width="1.5"/></svg>',
      'Cửa mở khóa',
    ],
    [
      '<svg viewBox="0 0 16 14" width="16" height="14" aria-hidden="true"><circle cx="8" cy="7" r="6" fill="#241215" stroke="#b9565a" stroke-width="1.2"/><path d="M5.6 6.4V5a2.4 2.4 0 0 1 4.8 0v1.4" fill="none" stroke="#e69090" stroke-width="1.3"/><rect x="4.6" y="6.4" width="6.8" height="4.8" rx="1" fill="#e69090"/></svg>',
      'Cửa đang khóa',
    ],
    [
      '<svg viewBox="0 0 22 14" width="22" height="14" aria-hidden="true"><rect x="1" y="3" width="9" height="8" rx="1.2" fill="#9e2d38" stroke="#e8c589" stroke-width="1.1"/><rect x="12" y="3" width="9" height="8" rx="1.2" fill="#9e2d38" stroke="#e8c589" stroke-width="1.1"/></svg>',
      'Cửa đôi đỏ',
    ],
  ];
  if (revealRoom13) {
    legendItems.push([
      '<svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true"><rect x="1" y="1" width="16" height="12" rx="3" fill="#0e2432" stroke="#8ecae6" stroke-width="1.6" stroke-dasharray="3.5 2.5"/></svg>',
      'Buồng cụt (3,2 m)',
    ]);
  }
  for (const [iconSvg, label] of legendItems) {
    const item = document.createElement('span');
    item.className = 'u1-map-legend-item';
    item.innerHTML = iconSvg;
    item.appendChild(document.createTextNode(label));
    legend.appendChild(item);
  }
  body.appendChild(legend);

  const actions = document.createElement('div');
  actions.className = 'foyer-modal-actions';
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'btn btn-primary';
  closeBtn.textContent = 'Đóng [M]';
  closeBtn.addEventListener('click', () => onClose?.());
  actions.appendChild(closeBtn);
  body.appendChild(actions);

  return body;
}

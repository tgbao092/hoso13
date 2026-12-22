// Minh họa 2D vẽ tay bằng SVG nội tuyến (100% offline, không dùng tài nguyên ngoài).
// Bảng màu: xanh đen (#0c1018), nâu gỗ (#2a1d17), đỏ nhung (#7a1f28), đèn vàng (#e8c589), tiếng vọng xanh (#8ecae6).

const TALLY_13 = Array.from({ length: 13 }, (_, i) => {
  const x = 14 + i * 7;
  const h = i % 5 === 4 ? 22 : 17;
  const slant = i % 5 === 4 ? 3 : 0;
  return `<line x1="${x}" y1="26" x2="${x + slant}" y2="${26 - h}" stroke="#f2e6cf" stroke-width="2" stroke-linecap="round"/>`;
}).join('');

export function renderTally13Svg(width = 120) {
  return `<svg viewBox="0 0 116 34" width="${width}" aria-label="Dấu 13 nét gạch">
    <rect x="2" y="2" width="112" height="30" rx="4" fill="#1b1412" stroke="#8e7a63" stroke-width="1.2"/>
    ${TALLY_13}
  </svg>`;
}

export function renderCueIconSvg(cueId) {
  const icons = {
    moon: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M30 8a15 15 0 1 0 10 26 12 12 0 1 1-10-26Z" fill="#e8c589" stroke="#3c2a1b" stroke-width="2"/></svg>`,
    door: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="13" y="6" width="22" height="36" fill="#2a1d17" stroke="#d9b98c" stroke-width="2.2"/><polygon points="24,8 33,10 33,38 24,40" fill="#8ecae6" opacity="0.65"/><circle cx="21" cy="25" r="2.2" fill="#e8c589"/></svg>`,
    train: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="10" width="28" height="24" rx="5" fill="#263140" stroke="#d9b98c" stroke-width="2"/><rect x="15" y="15" width="18" height="9" rx="2" fill="#8ecae6" opacity="0.7"/><circle cx="17" cy="29" r="2.5" fill="#e8c589"/><circle cx="31" cy="29" r="2.5" fill="#e8c589"/><path d="M14 38l4-4h12l4 4" stroke="#d9b98c" stroke-width="2.2" fill="none"/></svg>`,
    dark: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="16" fill="#090c12" stroke="#9ea6b3" stroke-width="2"/><line x1="12" y1="12" x2="36" y2="36" stroke="#c45c5c" stroke-width="3" stroke-linecap="round"/></svg>`,
  };
  return icons[cueId] || icons.dark;
}

export function renderPortraitSvg(characterId) {
  const portraits = {
    khoa: `
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect width="96" height="96" rx="8" fill="#18202c"/>
        <ellipse cx="48" cy="22" rx="44" ry="26" fill="#e8c589" opacity="0.1"/>
        <path d="M18 96c4-22 14-30 30-30s26 8 30 30Z" fill="#2c3e4d" stroke="#10151d" stroke-width="2"/>
        <path d="M40 66l8 14 8-14" fill="#d8cfc2" opacity="0.8"/>
        <rect x="42" y="54" width="12" height="14" rx="4" fill="#cfa684"/>
        <ellipse cx="48" cy="41" rx="15" ry="18" fill="#d7af8d" stroke="#241914" stroke-width="1.6"/>
        <path d="M32 39c0-15 8-22 17-22 11 0 16 9 16 20-4-6-9-8-16-8-7 0-12 3-17 10Z" fill="#1c1918"/>
        <path d="M39 41h5M52 41h5" stroke="#201614" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M43 50c3 2 7 2 10 0" stroke="#6c3f34" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <rect x="33" y="75" width="11" height="14" rx="2" fill="#9c8058" opacity="0.8"/>
      </svg>`,
    hoa: `
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect width="96" height="96" rx="8" fill="#1f1718"/>
        <ellipse cx="48" cy="22" rx="42" ry="22" fill="#d6a979" opacity="0.12"/>
        <path d="M16 96c5-24 14-31 32-31s27 7 32 31Z" fill="#5e1f27" stroke="#180d0e" stroke-width="2"/>
        <path d="M38 66c6 8 14 8 20 0" fill="none" stroke="#d8be90" stroke-width="2"/>
        <rect x="42" y="55" width="12" height="13" rx="4" fill="#c8a286"/>
        <ellipse cx="48" cy="41" rx="15" ry="18" fill="#d4b096" stroke="#261916" stroke-width="1.6"/>
        <path d="M31 43c0-16 8-24 18-24s17 9 17 24c-4-11-9-15-17-15s-13 4-18 15Z" fill="#8f8b88"/>
        <circle cx="48" cy="18" r="7" fill="#777370"/>
        <path d="M38 40h6M52 40h6" stroke="#241916" stroke-width="2"/>
        <rect x="36" y="36" width="10" height="7" rx="2" fill="none" stroke="#d8be90" stroke-width="1.4"/>
        <rect x="50" y="36" width="10" height="7" rx="2" fill="none" stroke="#d8be90" stroke-width="1.4"/>
        <line x1="46" y1="39" x2="50" y2="39" stroke="#d8be90" stroke-width="1.4"/>
        <path d="M43 51h10" stroke="#5d3830" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
    van: `
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect width="96" height="96" rx="8" fill="#18222a"/>
        <ellipse cx="48" cy="24" rx="40" ry="22" fill="#8ecae6" opacity="0.12"/>
        <path d="M18 96c4-22 14-30 30-30s26 8 30 30Z" fill="#3a2f39" stroke="#120f13" stroke-width="2"/>
        <path d="M36 66l12 10 12-10" fill="none" stroke="#c8b79f" stroke-width="2"/>
        <rect x="42" y="54" width="12" height="14" rx="4" fill="#d3b29b"/>
        <path d="M30 44c0-18 8-26 18-26s18 8 18 26l2 22c-5-4-8-6-12-6H40c-4 0-7 2-12 6Z" fill="#1e1b20"/>
        <ellipse cx="48" cy="41" rx="14" ry="17" fill="#dfc1ab" stroke="#241a18" stroke-width="1.5"/>
        <path d="M39 40c2-2 4-2 6 0M51 40c2-2 4-2 6 0" stroke="#241918" stroke-width="1.8" fill="none"/>
        <path d="M43 50c3-1 7-1 10 0" stroke="#854242" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      </svg>`,
    phuc: `
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect width="96" height="96" rx="8" fill="#0d1720"/>
        <ellipse cx="48" cy="48" rx="34" ry="38" fill="#8ecae6" opacity="0.14"/>
        <path d="M22 96c4-22 12-30 26-30s22 8 26 30Z" fill="#1d2f3c" opacity="0.85"/>
        <ellipse cx="48" cy="40" rx="14" ry="17" fill="#9eb9c7" opacity="0.62"/>
        <path d="M34 36c0-14 6-20 14-20s14 6 14 20c-4-6-9-8-14-8s-10 2-14 8Z" fill="#121e26" opacity="0.85"/>
        <line x1="20" y1="78" x2="76" y2="14" stroke="#b8e3f5" stroke-width="1.5" opacity="0.65"/>
        <line x1="28" y1="22" x2="66" y2="70" stroke="#b8e3f5" stroke-width="1" opacity="0.45"/>
      </svg>`,
    echo: `
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <rect width="96" height="96" rx="8" fill="#08131d"/>
        <circle cx="48" cy="48" r="10" fill="none" stroke="#8ecae6" stroke-width="2" opacity="0.9"/>
        <circle cx="48" cy="48" r="22" fill="none" stroke="#8ecae6" stroke-width="1.6" opacity="0.55" stroke-dasharray="6 4"/>
        <circle cx="48" cy="48" r="34" fill="none" stroke="#b8e3f5" stroke-width="1.2" opacity="0.3"/>
        <text x="48" y="53" text-anchor="middle" fill="#b8e3f5" font-size="14" font-family="serif">00:13</text>
      </svg>`,
    investigator: `
      <svg viewBox="0 0 160 160" aria-hidden="true">
        <defs>
          <radialGradient id="invBg" cx="50%" cy="36%" r="66%">
            <stop offset="0%" stop-color="#2a3542"/>
            <stop offset="54%" stop-color="#151c26"/>
            <stop offset="100%" stop-color="#090c12"/>
          </radialGradient>
          <radialGradient id="invAmber" cx="72%" cy="68%" r="50%">
            <stop offset="0%" stop-color="#e8c589" stop-opacity="0.38"/>
            <stop offset="48%" stop-color="#b57e3e" stop-opacity="0.12"/>
            <stop offset="100%" stop-color="#0c1018" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="invCyan" cx="24%" cy="30%" r="48%">
            <stop offset="0%" stop-color="#8ecae6" stop-opacity="0.25"/>
            <stop offset="100%" stop-color="#0c1018" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="coatGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#3e4742"/>
            <stop offset="48%" stop-color="#282f2c"/>
            <stop offset="100%" stop-color="#151918"/>
          </linearGradient>
          <linearGradient id="headGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#161a1f"/>
            <stop offset="68%" stop-color="#1f2327"/>
            <stop offset="100%" stop-color="#4e4032"/>
          </linearGradient>
          <linearGradient id="dossierGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#4f392b"/>
            <stop offset="100%" stop-color="#211610"/>
          </linearGradient>
        </defs>
        <rect width="160" height="160" rx="14" fill="url(#invBg)"/>
        <rect width="160" height="160" rx="14" fill="url(#invCyan)"/>
        <rect width="160" height="160" rx="14" fill="url(#invAmber)"/>
        <path d="M16 160 C22 122 44 106 80 100 C116 106 138 122 144 160 Z" fill="url(#coatGrad)" stroke="#0c0f11" stroke-width="2.2"/>
        <path d="M22 150 C30 120 48 106 66 102" fill="none" stroke="#8ecae6" stroke-width="1.6" opacity="0.45" stroke-linecap="round"/>
        <path d="M138 150 C130 120 112 106 94 102" fill="none" stroke="#e8c589" stroke-width="1.6" opacity="0.52" stroke-linecap="round"/>
        <rect x="70" y="82" width="20" height="24" rx="6" fill="#181c20"/>
        <path d="M80 32 C95 32 102 45 100 62 C99 71 96 78 90 84 C86 89 83 90 80 90 C77 90 74 89 70 84 C64 78 61 71 60 62 C58 45 65 32 80 32 Z" fill="url(#headGrad)"/>
        <path d="M58 65 C55 50 58 34 69 29 C78 24 91 25 99 33 C105 40 106 52 102 64 C101 54 98 47 92 44 C84 40 75 43 68 45 C62 48 59 56 58 65 Z" fill="#12151a"/>
        <path d="M100 62 C99 71 96 78 90 84 C87 87 84 89 82 90" fill="none" stroke="#e8c589" stroke-width="1.5" opacity="0.65" stroke-linecap="round"/>
        <path d="M46 112 L58 78 L80 105 L66 124 Z" fill="#29302d" stroke="#0c0f11" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M114 112 L102 78 L80 105 L94 124 Z" fill="#333b37" stroke="#0c0f11" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M102 78 L114 112 L94 124" fill="none" stroke="#f0d092" stroke-width="1.5" opacity="0.82" stroke-linejoin="round"/>
        <path d="M36 128 L87 120 L96 160 L43 160 Z" fill="url(#dossierGrad)" stroke="#100a07" stroke-width="1.8"/>
        <circle cx="75" cy="139" r="2" fill="#b5925b"/>
        <g transform="translate(110,127) rotate(-24)">
          <rect x="-4" y="-1" width="8" height="29" rx="3" fill="#242930" stroke="#0b0e12" stroke-width="1.3"/>
          <rect x="-3.5" y="2" width="7" height="3" fill="#b5925b"/>
          <ellipse cx="0" cy="-1" rx="3.4" ry="2" fill="#fff2ce"/>
          <circle cx="0" cy="-4" r="10" fill="#e8c589" opacity="0.34"/>
        </g>
        <rect x="2" y="2" width="156" height="156" rx="12" fill="none" stroke="#b5925b" stroke-width="1.2" opacity="0.4"/>
      </svg>`,
  };
  return portraits[characterId] || portraits.investigator;
}

export function renderEvidenceSvg(evidenceId) {
  const wrap = (inner, bg = '#1b1615') =>
    `<svg viewBox="0 0 120 84" class="evidence-svg" aria-hidden="true">
      <rect width="120" height="84" rx="6" fill="${bg}"/>
      <rect x="2" y="2" width="116" height="80" rx="5" fill="none" stroke="#6f5a44" stroke-width="1.2" opacity="0.6"/>
      ${inner}
    </svg>`;

  const map = {
    ev_clock: wrap(`<circle cx="60" cy="42" r="29" fill="#d9cbb0" stroke="#3c2b1c" stroke-width="4"/><circle cx="60" cy="42" r="24" fill="none" stroke="#6b5239" stroke-width="1.2"/><line x1="60" y1="42" x2="60" y2="23" stroke="#1b1411" stroke-width="2.6"/><line x1="60" y1="42" x2="73" y2="31" stroke="#7a1f28" stroke-width="2.2"/><text x="60" y="60" text-anchor="middle" font-size="10" fill="#2b1f18" font-family="monospace">00:13</text>`),
    ev_current_plan: wrap(`<rect x="18" y="14" width="84" height="56" fill="#263647" stroke="#9ec0dc" stroke-width="1.5"/><rect x="28" y="26" width="52" height="24" fill="none" stroke="#cbe2f5" stroke-width="1.8" stroke-dasharray="4 2"/><text x="60" y="61" text-anchor="middle" font-size="9" fill="#cbe2f5">12 phòng • 12,8 m</text>`),
    ev_old_plan: wrap(`<rect x="16" y="14" width="88" height="56" fill="#3a2f22" stroke="#d8be90" stroke-width="1.6"/><rect x="24" y="24" width="52" height="24" fill="none" stroke="#e8d4ac" stroke-width="1.6"/><rect x="76" y="24" width="20" height="24" fill="#7a1f28" opacity="0.7" stroke="#f0d9ab" stroke-width="1.6"/><text x="86" y="40" text-anchor="middle" font-size="9" fill="#f7ecd4">13</text><text x="60" y="61" text-anchor="middle" font-size="9" fill="#e8d4ac">2009 • 16 m</text>`),
    ev_program: wrap(`<polygon points="24,14 88,12 94,72 28,70" fill="#e5d7be" stroke="#5c452d" stroke-width="1.4"/><line x1="36" y1="28" x2="78" y2="27" stroke="#3c2b1c" stroke-width="2"/><line x1="36" y1="38" x2="74" y2="37" stroke="#5c452d" stroke-width="1.4"/><line x1="36" y1="48" x2="70" y2="47" stroke="#7a1f28" stroke-width="1.6"/><text x="58" y="62" text-anchor="middle" font-size="8" fill="#7a1f28">Cue số 13</text>`),
    ev_light_log: wrap(`<rect x="20" y="12" width="80" height="60" fill="#232830" stroke="#9ea6b3" stroke-width="1.4"/><line x1="30" y1="26" x2="90" y2="26" stroke="#8ecae6" stroke-width="1.5"/><line x1="30" y1="39" x2="86" y2="39" stroke="#e8c589" stroke-width="1.5"/><line x1="30" y1="52" x2="78" y2="52" stroke="#8ecae6" stroke-width="1.5"/><text x="60" y="66" text-anchor="middle" font-size="8" fill="#cbd5e1">00:13 • 00:17 • 00:26</text>`),
    ev_timer: wrap(`<rect x="30" y="20" width="60" height="44" rx="6" fill="#2f353b" stroke="#9ea6b3" stroke-width="2"/><rect x="40" y="30" width="40" height="16" fill="#101816" stroke="#6d8f72"/><text x="60" y="42" text-anchor="middle" font-size="10" fill="#9ed8a2" font-family="monospace">00:13</text><circle cx="48" cy="56" r="3" fill="#c45c5c"/><circle cx="72" cy="56" r="3" fill="#e8c589"/>`),
    ev_speaker_wire: wrap(`<path d="M18 62c16-30 34 8 52-24 10-18 18-10 26 2" fill="none" stroke="#c45c5c" stroke-width="3.2" stroke-linecap="round"/><rect x="82" y="24" width="22" height="30" rx="3" fill="#2a2d33" stroke="#9ea6b3" stroke-width="1.6"/><circle cx="93" cy="39" r="6" fill="#14161a" stroke="#e8c589" stroke-width="1.4"/>`),
    ev_key_log: wrap(`<rect x="26" y="14" width="68" height="56" rx="3" fill="#5e3a28" stroke="#c7a576" stroke-width="1.5"/><rect x="34" y="20" width="54" height="44" fill="#e6d6b8"/><circle cx="48" cy="40" r="6" fill="none" stroke="#7a1f28" stroke-width="2"/><line x1="54" y1="40" x2="78" y2="40" stroke="#7a1f28" stroke-width="2"/><line x1="72" y1="40" x2="72" y2="46" stroke="#7a1f28" stroke-width="2"/>`),
    ev_cast_photo: wrap(`<rect x="20" y="14" width="80" height="56" fill="#cfc3ad" stroke="#4a3a2c" stroke-width="2"/><rect x="26" y="20" width="68" height="42" fill="#2f3237"/><circle cx="46" cy="38" r="7" fill="#a8b4be"/><circle cx="68" cy="39" r="7" fill="#d5b8a1"/><line x1="34" y1="22" x2="54" y2="58" stroke="#f0f5f9" stroke-width="1.6"/>`),
    ev_rehearsal_schedule: wrap(`<rect x="24" y="12" width="72" height="60" fill="#e9dec7" stroke="#5b4631" stroke-width="1.4"/><line x1="34" y1="28" x2="86" y2="28" stroke="#5b4631" stroke-width="1.4"/><line x1="34" y1="40" x2="86" y2="40" stroke="#5b4631" stroke-width="1.4"/><rect x="34" y="46" width="52" height="14" fill="#7a1f28" opacity="0.2"/><text x="60" y="56" text-anchor="middle" font-size="9" fill="#7a1f28">00:10 — Vân</text>`),
    ev_hoa_letter: wrap(`<rect x="22" y="18" width="76" height="48" fill="#e2d1b2" stroke="#593c28" stroke-width="1.6"/><path d="M22 18l38 26 38-26" fill="none" stroke="#855a3b" stroke-width="1.6"/><circle cx="60" cy="44" r="9" fill="#7a1f28" stroke="#470e14" stroke-width="1.4"/><text x="60" y="47" text-anchor="middle" font-size="8" fill="#f3dfc0">H</text>`),
    ev_power_check: wrap(`<rect x="22" y="14" width="76" height="56" fill="#d9dfe6" stroke="#475569" stroke-width="1.6"/><path d="M62 22l-14 22h11l-4 18 16-24H59Z" fill="#d97706" stroke="#5c2d06" stroke-width="1.2"/><text x="60" y="76" text-anchor="middle" font-size="8" fill="#cbd5e1">NGẮT NGUỒN</text>`),
    ev_phuc_tape: wrap(`<rect x="18" y="20" width="84" height="44" rx="5" fill="#242933" stroke="#8ecae6" stroke-width="1.6"/><rect x="26" y="26" width="68" height="18" fill="#d6c5a3"/><circle cx="42" cy="52" r="7" fill="#0d131a" stroke="#8ecae6" stroke-width="1.4"/><circle cx="78" cy="52" r="7" fill="#0d131a" stroke="#8ecae6" stroke-width="1.4"/><text x="60" y="38" text-anchor="middle" font-size="8" fill="#2a1d17">PHÚC • 2013</text>`, '#101d28'),
    ev_train_ticket: wrap(`<rect x="12" y="16" width="96" height="52" rx="4" fill="#d9c39b" stroke="#4d3720" stroke-width="1.6"/><line x1="84" y1="16" x2="84" y2="68" stroke="#4d3720" stroke-dasharray="3 3"/><text x="48" y="32" text-anchor="middle" font-size="8" fill="#2b1e14" font-weight="bold">BẠCH LIỄU</text><text x="48" y="44" text-anchor="middle" font-size="7" fill="#7a1f28">CHUYẾN CUỐI • GHẾ 13</text><g transform="translate(17,48) scale(0.55)">${TALLY_13}</g><text x="96" y="45" text-anchor="middle" font-size="8" fill="#4d3720">13</text>`, '#16212c'),
    ev_prop_dust: wrap(`<rect x="22" y="26" width="76" height="36" fill="#4f433b" stroke="#261e19" stroke-width="1.8"/><rect x="40" y="34" width="38" height="20" fill="#2b231f" stroke="#d8be90" stroke-width="1.2" stroke-dasharray="4 2"/>`),
    ev_khoa_note: wrap(`<polygon points="24,18 96,14 92,70 20,66" fill="#f0e4c8" stroke="#6c5234" stroke-width="1.4"/><line x1="32" y1="30" x2="84" y2="28" stroke="#3c2b1c" stroke-width="1.5"/><line x1="32" y1="42" x2="80" y2="40" stroke="#3c2b1c" stroke-width="1.5"/><line x1="32" y1="54" x2="68" y2="52" stroke="#7a1f28" stroke-width="1.6"/>`),
    ev_seal_record: wrap(`<rect x="22" y="12" width="76" height="60" fill="#e5d6ba" stroke="#5b3e28" stroke-width="1.6"/><text x="60" y="29" text-anchor="middle" font-size="9" fill="#7a1f28" font-weight="bold">NIÊM PHONG</text><line x1="34" y1="40" x2="86" y2="40" stroke="#473322" stroke-width="1.4"/><path d="M40 58c8-10 14 4 22-4 6-6 10 2 18-3" fill="none" stroke="#1e293b" stroke-width="2"/>`),
    ev_chalk_marks: wrap(`<path d="M22 64L48 44l18 6 16-24" fill="none" stroke="#d9f0fa" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 5"/><circle cx="84" cy="24" r="3" fill="#8ecae6"/>`, '#0b1926'),
  };
  return map[evidenceId] || wrap(`<circle cx="60" cy="42" r="18" fill="#8ecae6"/>`);
}

export const TITLE_BACKDROP_ASSET = 'assets/scenes/title_backdrop.png';
export const TITLE_BACKDROP_SVG_ASSET = 'assets/scenes/title_backdrop.svg';
export const INVESTIGATOR_PORTRAIT_ASSET = 'assets/characters/investigator_portrait.png';
export const INVESTIGATOR_PORTRAIT_SVG_ASSET = 'assets/characters/investigator_portrait.svg';

export function renderTitleBackdropSvg() {
  return `<svg viewBox="0 0 1600 900" class="title-backdrop-svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="tbSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#070a10"/>
        <stop offset="48%" stop-color="#0c131f"/>
        <stop offset="100%" stop-color="#141820"/>
      </linearGradient>
      <radialGradient id="tbAmber" cx="18%" cy="40%" r="36%">
        <stop offset="0%" stop-color="#e8c589" stop-opacity="0.48"/>
        <stop offset="42%" stop-color="#b57d3e" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#0c1018" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="tbCyan" cx="84%" cy="48%" r="40%">
        <stop offset="0%" stop-color="#8ecae6" stop-opacity="0.28"/>
        <stop offset="50%" stop-color="#2c536d" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#0c1018" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="tbRed" cx="85%" cy="39%" r="10%">
        <stop offset="0%" stop-color="#d06565" stop-opacity="0.72"/>
        <stop offset="45%" stop-color="#9e2d38" stop-opacity="0.2"/>
        <stop offset="100%" stop-color="#0c1018" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="tbCenter" cx="50%" cy="54%" r="38%">
        <stop offset="0%" stop-color="#090c13" stop-opacity="0.9"/>
        <stop offset="65%" stop-color="#0c1018" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#0c1018" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="tbVelvet" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#350b11"/>
        <stop offset="42%" stop-color="#7a1f28"/>
        <stop offset="72%" stop-color="#4d131a"/>
        <stop offset="100%" stop-color="#1b090c"/>
      </linearGradient>
    </defs>
    <rect width="1600" height="900" fill="url(#tbSky)"/>
    <ellipse cx="800" cy="560" rx="900" ry="180" fill="#182433" opacity="0.28"/>
    <g opacity="0.34" stroke="#5b7896" fill="none">
      <path d="M980 510 L1000 185 L1020 510" stroke-width="2.2"/>
      <line x1="985" y1="430" x2="1015" y2="430" stroke-width="1.6"/>
      <line x1="989" y1="360" x2="1011" y2="360" stroke-width="1.6"/>
      <line x1="993" y1="295" x2="1007" y2="295" stroke-width="1.5"/>
      <line x1="996" y1="238" x2="1004" y2="238" stroke-width="1.4"/>
      <path d="M985 430 L1011 360 M1015 430 L989 360 M989 360 L1007 295 M1011 360 L993 295 M993 295 L1004 238 M1007 295 L996 238" stroke-width="1"/>
      <line x1="1000" y1="185" x2="1000" y2="148" stroke-width="1.8"/>
      <circle cx="1000" cy="148" r="3" fill="#d06565" stroke="none" opacity="0.7"/>
    </g>
    <rect x="0" y="610" width="1600" height="290" fill="#0d1119"/>
    <g opacity="0.16" stroke="#8e9aa8" stroke-width="1.2">
      <path d="M0 660 H1600 M0 708 H1600 M0 762 H1600 M0 826 H1600"/>
      <path d="M120 660 L90 708 M280 660 L250 708 M440 660 L420 708 M1160 660 L1180 708 M1320 660 L1350 708 M1480 660 L1520 708"/>
    </g>
    <g>
      <rect x="0" y="0" width="330" height="680" fill="#1b1210"/>
      <rect x="0" y="0" width="210" height="690" fill="#241612" stroke="#0d0807" stroke-width="4"/>
      <path d="M210 0 L345 0 L345 640 L210 665 Z" fill="#150d0c" stroke="#3c2a21" stroke-width="3"/>
      <path d="M0 0 H290 C268 180 245 360 278 655 H0 Z" fill="url(#tbVelvet)"/>
      <path d="M55 0 C40 200 62 420 42 660" fill="none" stroke="#26070c" stroke-width="14" opacity="0.55"/>
      <path d="M122 0 C105 190 132 410 112 658" fill="none" stroke="#9e2d38" stroke-width="10" opacity="0.32"/>
      <path d="M198 0 C182 210 208 420 185 656" fill="none" stroke="#24070a" stroke-width="12" opacity="0.6"/>
      <path d="M286 0 C264 180 242 360 274 654" fill="none" stroke="#b5925b" stroke-width="3" opacity="0.55"/>
      <rect x="292" y="295" width="12" height="390" fill="#1b1716"/>
      <path d="M276 295 H320 L312 246 H284 Z" fill="#2e241b" stroke="#b5925b" stroke-width="2"/>
      <path d="M286 256 H310 L306 286 H290 Z" fill="#e8c589" opacity="0.9"/>
      <path d="M272 246 L298 228 L324 246 Z" fill="#1d1816"/>
    </g>
    <g>
      <path d="M1110 900 L1295 570" stroke="#7892a8" stroke-width="4" opacity="0.55"/>
      <path d="M1220 900 L1340 570" stroke="#7892a8" stroke-width="4" opacity="0.55"/>
      <path d="M1370 900 L1410 570" stroke="#6d869c" stroke-width="3.5" opacity="0.45"/>
      <path d="M1500 900 L1462 570" stroke="#6d869c" stroke-width="3.5" opacity="0.45"/>
      <g stroke="#2a221d" stroke-width="4" opacity="0.65">
        <line x1="1125" y1="840" x2="1245" y2="840"/>
        <line x1="1158" y1="780" x2="1268" y2="780"/>
        <line x1="1192" y1="726" x2="1288" y2="726"/>
        <line x1="1224" y1="678" x2="1306" y2="678"/>
        <line x1="1252" y1="636" x2="1320" y2="636"/>
      </g>
      <path d="M1600 90 L1235 165 L1260 205 L1600 150 Z" fill="#151d26" stroke="#314150" stroke-width="3"/>
      <rect x="1450" y="165" width="16" height="515" fill="#131921" stroke="#2c3a48" stroke-width="2"/>
      <path d="M1450 220 Q1390 198 1345 186" fill="none" stroke="#3a4c5e" stroke-width="4"/>
      <path d="M1466 238 Q1525 198 1580 176" fill="none" stroke="#3a4c5e" stroke-width="4"/>
      <rect x="1352" y="332" width="10" height="248" fill="#1a222b"/>
      <rect x="1344" y="316" width="26" height="58" rx="6" fill="#0d131a" stroke="#3b4c5e" stroke-width="2"/>
      <circle cx="1357" cy="336" r="7" fill="#d06565"/>
      <circle cx="1357" cy="358" r="5" fill="#23303d"/>
      <path d="M1395 196 V240" stroke="#485a6b" stroke-width="2"/>
      <ellipse cx="1395" cy="252" rx="10" ry="13" fill="#8ecae6" opacity="0.72"/>
    </g>
    <rect width="1600" height="900" fill="url(#tbAmber)"/>
    <rect width="1600" height="900" fill="url(#tbCyan)"/>
    <rect width="1600" height="900" fill="url(#tbRed)"/>
    <ellipse cx="820" cy="615" rx="620" ry="92" fill="#8ecae6" opacity="0.06"/>
    <ellipse cx="640" cy="655" rx="480" ry="68" fill="#b8e3f5" opacity="0.04"/>
    <rect width="1600" height="900" fill="url(#tbCenter)"/>
  </svg>`;
}

export const SCENE_IMAGE_DIR = 'assets/scenes/nano_banana_3';

export const SCENE_ASSET_FILES = [
  'exterior.png',
  'exterior_ticket.png',
  'foyer.png',
  'auditorium.png',
  'auditorium_echo.png',
  'backstage.png',
  'dressing.png',
  'dressing_open.png',
  'booth.png',
  'booth_unlocked.png',
  'office.png',
  'office_van.png',
  'room13_beat1.png',
  'room13_beat2.png',
  'room13_beat3.png',
];

export function getSceneImageSpec(sceneId, state = {}) {
  const f = state.flags || {};
  const echoMode = Boolean(state.echoActive) || (sceneId === 'auditorium' && f.heard_first_echo && state.echoPulse);

  switch (sceneId) {
    case 'exterior':
      return {
        src: `${SCENE_IMAGE_DIR}/${f.found_train_ticket ? 'exterior_ticket.png' : 'exterior.png'}`,
        alt: 'Mặt tiền Nhà Hát Màn Đen',
        echoMode: false,
      };
    case 'foyer':
      return {
        src: `${SCENE_IMAGE_DIR}/foyer.png`,
        alt: 'Sảnh Nhà Hát Màn Đen',
        echoMode: false,
      };
    case 'auditorium':
      return {
        src: `${SCENE_IMAGE_DIR}/${echoMode ? 'auditorium_echo.png' : 'auditorium.png'}`,
        alt: echoMode ? 'Khán phòng trong tiếng vọng 00:13' : 'Khán phòng',
        echoMode,
      };
    case 'backstage':
      return {
        src: `${SCENE_IMAGE_DIR}/backstage.png`,
        alt: 'Hậu trường',
        echoMode: false,
      };
    case 'dressing':
      return {
        src: `${SCENE_IMAGE_DIR}/${f.opened_hidden_door ? 'dressing_open.png' : 'dressing.png'}`,
        alt: f.opened_hidden_door ? 'Phòng hóa trang — lối vào Phòng 13 đã mở' : 'Phòng hóa trang',
        echoMode: Boolean(f.opened_hidden_door),
      };
    case 'booth':
      return {
        src: `${SCENE_IMAGE_DIR}/${f.solved_light_sequence ? 'booth_unlocked.png' : 'booth.png'}`,
        alt: f.solved_light_sequence ? 'Phòng điều khiển — ngăn bàn cue đã mở' : 'Phòng điều khiển',
        echoMode: false,
      };
    case 'office':
      return {
        src: `${SCENE_IMAGE_DIR}/${f.van_arrived ? 'office_van.png' : 'office.png'}`,
        alt: f.van_arrived ? 'Văn phòng giám đốc — có mặt bà Hòa và bà Vân' : 'Văn phòng giám đốc',
        echoMode: false,
      };
    case 'room13': {
      const beat = Math.min(3, Math.max(1, Number(state.echoBeat) || 1));
      const altByBeat = {
        1: 'Phòng 13 trong tiếng vọng 00:13 — nhịp 1/3: cánh cửa lối ra còn mở',
        2: 'Phòng 13 trong tiếng vọng 00:13 — nhịp 2/3: bóng Phúc thoáng hiện trong gương nứt',
        3: 'Phòng 13 trong tiếng vọng 00:13 — nhịp 3/3: cánh cửa lối ra đã biến mất',
      };
      return {
        src: `${SCENE_IMAGE_DIR}/room13_beat${beat}.png`,
        alt: altByBeat[beat],
        echoMode: true,
        beat,
      };
    }
    default:
      return null;
  }
}

export function renderSceneSvg(sceneId, state = {}) {
  const spec = getSceneImageSpec(sceneId, state);
  if (!spec) return renderLegacySceneSvg(sceneId, state);
  const beatCls = spec.beat ? ` echo-beat-${spec.beat}` : '';
  return `<div class="scene-backdrop${spec.echoMode ? ' is-echo' : ''}${beatCls}" data-scene="${sceneId}">
    <img class="scene-img" src="${spec.src}" alt="${spec.alt}" draggable="false" />
  </div>`;
}

// Các bối cảnh chính 2D SVG bản gốc (1000 x 562 tỷ lệ 16:9) — giữ làm bản dự phòng.
export function renderLegacySceneSvg(sceneId, state) {
  const f = state.flags;
  const echoMode = Boolean(state.echoActive) || (sceneId === 'auditorium' && f.heard_first_echo && state.echoPulse);

  switch (sceneId) {
    case 'exterior':
      return `<svg viewBox="0 0 1000 562" class="scene-svg" role="img" aria-label="Mặt tiền Nhà Hát Màn Đen">
        <defs>
          <linearGradient id="skyExt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0a101b"/><stop offset="70%" stop-color="#152030"/><stop offset="100%" stop-color="#22191c"/></linearGradient>
          <radialGradient id="lampExt" cx="50%" cy="62%" r="36%"><stop offset="0%" stop-color="#e8c589" stop-opacity="0.45"/><stop offset="100%" stop-color="#0a101b" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="1000" height="562" fill="url(#skyExt)"/>
        <circle cx="810" cy="95" r="44" fill="#d9e4ee" opacity="0.82"/>
        <circle cx="826" cy="86" r="38" fill="#0d1522"/>
        <rect x="0" y="425" width="1000" height="137" fill="#171416"/>
        <rect x="230" y="135" width="540" height="310" fill="#2a1d19" stroke="#110d0b" stroke-width="4"/>
        <polygon points="200,145 500,60 800,145" fill="#1c1413" stroke="#3c2a21" stroke-width="4"/>
        <rect x="290" y="175" width="420" height="62" rx="6" fill="#4f1720" stroke="#c7a576" stroke-width="3"/>
        <text x="500" y="216" text-anchor="middle" fill="#f3dfc0" font-size="30" font-family="'Segoe UI', system-ui, sans-serif" font-weight="700" letter-spacing="3">NHÀ HÁT MÀN ĐEN</text>
        <rect x="360" y="295" width="280" height="150" fill="#141010" stroke="#856947" stroke-width="3"/>
        <rect x="380" y="315" width="110" height="130" fill="#3b151a" stroke="#c7a576" stroke-width="2"/>
        <rect x="510" y="315" width="110" height="130" fill="#3b151a" stroke="#c7a576" stroke-width="2"/>
        <ellipse cx="500" cy="360" rx="340" ry="200" fill="url(#lampExt)"/>
        <rect x="70" y="240" width="8" height="215" fill="#1d1b1e"/>
        <circle cx="74" cy="240" r="14" fill="#e8c589" opacity="0.85"/>
        <rect x="920" y="240" width="8" height="215" fill="#1d1b1e"/>
        <circle cx="924" cy="240" r="14" fill="#e8c589" opacity="0.85"/>
        ${f.found_train_ticket ? `
          <g transform="translate(760,330)">
            <rect width="190" height="90" rx="8" fill="#0f2330" stroke="#8ecae6" stroke-width="2.5"/>
            <text x="95" y="30" text-anchor="middle" fill="#b8e3f5" font-size="15" font-weight="bold">TUYẾN TẬP 2</text>
            <text x="95" y="54" text-anchor="middle" fill="#e8c589" font-size="18">Ga Bạch Liễu →</text>
            <text x="95" y="74" text-anchor="middle" fill="#cbd5e1" font-size="12">Chuyến cuối • Ghế 13</text>
          </g>` : ''}
      </svg>`;

    case 'foyer':
      return `<svg viewBox="0 0 1000 562" class="scene-svg" role="img" aria-label="Sảnh Nhà Hát Màn Đen">
        <defs>
          <radialGradient id="spotFoyer" cx="50%" cy="18%" r="60%"><stop offset="0%" stop-color="#e8c589" stop-opacity="0.34"/><stop offset="100%" stop-color="#0b0e14" stop-opacity="0.92"/></radialGradient>
        </defs>
        <rect width="1000" height="562" fill="#1c1412"/>
        <polygon points="0,390 1000,390 1000,562 0,562" fill="#2e1d18"/>
        <polygon points="340,390 660,390 810,562 190,562" fill="#6b1d26" opacity="0.72"/>
        <rect x="0" y="0" width="1000" height="390" fill="#281b16"/>
        <rect x="34" y="96" width="180" height="210" rx="4" fill="#3a291f" stroke="#a08056" stroke-width="3"/>
        <rect x="48" y="114" width="152" height="174" fill="#e6d6b8"/>
        <text x="124" y="148" text-anchor="middle" fill="#7a1f28" font-size="16" font-weight="bold">THÔNG BÁO</text>
        <text x="124" y="176" text-anchor="middle" fill="#2d1f16" font-size="13">Cải tạo nhà hát</text>
        <text x="124" y="198" text-anchor="middle" fill="#2d1f16" font-size="13">tuần tới</text>
        <line x1="64" y1="220" x2="184" y2="220" stroke="#7a6045" stroke-width="2"/>
        <rect x="405" y="140" width="190" height="250" rx="4" fill="#4f161e" stroke="#a08056" stroke-width="4"/>
        <text x="500" y="176" text-anchor="middle" fill="#e8c589" font-size="16" letter-spacing="2">KHÁN PHÒNG</text>
        <line x1="500" y1="190" x2="500" y2="390" stroke="#290a0e" stroke-width="4"/>
        <circle cx="500" cy="78" r="46" fill="#e4d6bb" stroke="#85653d" stroke-width="6"/>
        <line x1="500" y1="78" x2="500" y2="48" stroke="#1e1410" stroke-width="4"/>
        <line x1="500" y1="78" x2="522" y2="62" stroke="#7a1f28" stroke-width="3"/>
        <text x="500" y="108" text-anchor="middle" fill="#2a1d17" font-size="14" font-family="monospace">00:13</text>
        <rect x="650" y="235" width="235" height="165" fill="#3a251c" stroke="#a08056" stroke-width="3"/>
        <rect x="678" y="255" width="180" height="75" fill="#171212" stroke="#7f6342" stroke-width="2"/>
        <rect x="708" y="276" width="118" height="36" fill="none" stroke="#8e7a63" stroke-dasharray="5 3" stroke-width="1.5"/>
        <text x="767" y="366" text-anchor="middle" fill="#d8be90" font-size="15">QUẦY VÉ</text>
        <rect x="895" y="138" width="90" height="252" fill="#241916" stroke="#7f6342" stroke-width="2.5"/>
        <text x="940" y="170" text-anchor="middle" fill="#d8be90" font-size="12">VĂN PHÒNG</text>
        <g transform="translate(260,210)">
          <path d="M20 185c5-60 22-85 45-85s40 25 45 85Z" fill="#283847" stroke="#0f151d" stroke-width="3"/>
          <ellipse cx="65" cy="70" rx="22" ry="26" fill="#d5ae8b" stroke="#241914" stroke-width="2"/>
          <path d="M42 67c0-20 10-30 24-30 14 0 22 12 22 28-6-9-13-12-22-12-10 0-17 4-24 14Z" fill="#1c1918"/>
          <text x="65" y="160" text-anchor="middle" fill="#f3dfc0" font-size="13">KHOA</text>
        </g>
        <rect width="1000" height="562" fill="url(#spotFoyer)"/>
      </svg>`;

    case 'auditorium':
      return `<svg viewBox="0 0 1000 562" class="scene-svg" role="img" aria-label="Khán phòng">
        <defs>
          <radialGradient id="audSpot" cx="50%" cy="32%" r="55%">
            <stop offset="0%" stop-color="${echoMode ? '#8ecae6' : '#e8c589'}" stop-opacity="${echoMode ? '0.45' : '0.32'}"/>
            <stop offset="100%" stop-color="#06090f" stop-opacity="0.94"/>
          </radialGradient>
        </defs>
        <rect width="1000" height="562" fill="${echoMode ? '#091520' : '#120d0e'}"/>
        <rect x="115" y="80" width="770" height="270" fill="${echoMode ? '#0d2233' : '#1f1513'}" stroke="#5b4331" stroke-width="4"/>
        <polygon points="90,350 910,350 960,402 40,402" fill="#3a281d" stroke="#1b120e" stroke-width="3"/>
        <path d="M115 80h165c-15 80-10 180-35 270H115Z" fill="${echoMode ? '#22475e' : '#7a1f28'}" stroke="#1e0b0e" stroke-width="3"/>
        <path d="M885 80H720c15 80 10 180 35 270h130Z" fill="${echoMode ? '#22475e' : '#7a1f28'}" stroke="#1e0b0e" stroke-width="3"/>
        <path d="M115 80h770v32c-120 26-260-12-385 18-125-30-265 8-385-18Z" fill="${echoMode ? '#1b3a4f' : '#631720'}"/>
        <line x1="205" y1="350" x2="265" y2="395" stroke="#d8be90" stroke-width="3" opacity="0.65" stroke-dasharray="10 6"/>
        <rect x="65" y="422" width="870" height="140" fill="#1b1214"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<rect x="${90 + i * 84}" y="445" width="66" height="48" rx="8" fill="${echoMode ? '#243c4d' : '#5e1a22'}" stroke="#12090b" stroke-width="2"/>`).join('')}
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<rect x="${80 + i * 86}" y="492" width="70" height="54" rx="9" fill="${echoMode ? '#1c303e' : '#4a141b'}" stroke="#0c0709" stroke-width="2"/>`).join('')}
        <polygon points="365,456 410,452 414,484 368,486" fill="#e6d6b8" stroke="#5c452d" stroke-width="1.5"/>
        <rect x="850" y="210" width="90" height="140" fill="#161113" stroke="#856947" stroke-width="2"/>
        <text x="895" y="278" text-anchor="middle" fill="#d8be90" font-size="11">CÁNH GÀ</text>
        ${echoMode ? `<text x="500" y="218" text-anchor="middle" fill="#b8e3f5" font-size="22" opacity="0.8">“Cảnh cuối… bắt đầu.”</text>` : ''}
        <rect width="1000" height="562" fill="url(#audSpot)"/>
      </svg>`;

    case 'backstage':
      return `<svg viewBox="0 0 1000 562" class="scene-svg" role="img" aria-label="Hậu trường">
        <defs><radialGradient id="bsLight" cx="45%" cy="22%" r="60%"><stop offset="0%" stop-color="#e8c589" stop-opacity="0.28"/><stop offset="100%" stop-color="#090c12" stop-opacity="0.93"/></radialGradient></defs>
        <rect width="1000" height="562" fill="#171413"/>
        <rect x="0" y="388" width="1000" height="174" fill="#2b201a"/>
        <line x1="160" y1="0" x2="160" y2="388" stroke="#3c3027" stroke-width="10"/>
        <line x1="480" y1="0" x2="480" y2="388" stroke="#3c3027" stroke-width="10"/>
        <line x1="780" y1="0" x2="780" y2="388" stroke="#3c3027" stroke-width="10"/>
        <rect x="92" y="268" width="190" height="140" fill="#4f3827" stroke="#1e140e" stroke-width="3"/>
        <rect x="118" y="290" width="138" height="96" fill="none" stroke="#856545" stroke-width="2"/>
        <text x="187" y="346" text-anchor="middle" fill="#e6d6b8" font-size="14">HỘP ĐẠO CỤ</text>
        <rect x="330" y="138" width="115" height="252" fill="#32383f" stroke="#7d8691" stroke-width="3"/>
        <text x="387" y="176" text-anchor="middle" fill="#dce3eb" font-size="12">TỦ CHÌA KHÓA</text>
        <rect x="520" y="128" width="145" height="260" fill="#2c1d18" stroke="#a08056" stroke-width="3"/>
        <text x="592" y="168" text-anchor="middle" fill="#e8c589" font-size="13">KHO HẬU TRƯỜNG</text>
        <rect x="745" y="160" width="160" height="228" fill="#1d2530" stroke="#7c96ad" stroke-width="3"/>
        <text x="825" y="200" text-anchor="middle" fill="#b8d0e3" font-size="13">ĐIỀU KHIỂN</text>
        <path d="M235 445c8 2 18 2 22 10-8 6-20 4-24-2Z" fill="#706254" opacity="0.55"/>
        <path d="M285 432c8 2 18 2 22 10-8 6-20 4-24-2Z" fill="#706254" opacity="0.55"/>
        <rect width="1000" height="562" fill="url(#bsLight)"/>
      </svg>`;

    case 'dressing':
      return `<svg viewBox="0 0 1000 562" class="scene-svg" role="img" aria-label="Phòng hóa trang">
        <defs><radialGradient id="drLight" cx="56%" cy="32%" r="60%"><stop offset="0%" stop-color="${f.opened_hidden_door ? '#8ecae6' : '#e8c589'}" stop-opacity="0.3"/><stop offset="100%" stop-color="#090c12" stop-opacity="0.93"/></radialGradient></defs>
        <rect width="1000" height="562" fill="#201715"/>
        <rect x="0" y="392" width="1000" height="170" fill="#2e201a"/>
        <rect x="65" y="165" width="195" height="215" fill="#2c2427" stroke="#6f5a44" stroke-width="3"/>
        <path d="M115 215l28 16v115h-56V231Z" fill="#7a1f28" stroke="#1e0b0e" stroke-width="2"/>
        <path d="M175 215l26 16v105h-52V231Z" fill="#3a4554" stroke="#121820" stroke-width="2"/>
        <rect x="330" y="318" width="440" height="105" fill="#3d291e" stroke="#1b120e" stroke-width="3"/>
        ${f.opened_hidden_door ? `
          <rect x="460" y="96" width="180" height="296" fill="#07131d" stroke="#8ecae6" stroke-width="4"/>
          <ellipse cx="550" cy="244" rx="70" ry="120" fill="#8ecae6" opacity="0.16"/>
          <text x="550" y="246" text-anchor="middle" fill="#b8e3f5" font-size="18" letter-spacing="2">PHÒNG 13</text>
          <rect x="646" y="102" width="160" height="205" fill="#6b7c87" stroke="#a08056" stroke-width="6"/>
        ` : `
          <rect x="430" y="92" width="240" height="226" fill="#5e707d" stroke="#a08056" stroke-width="8"/>
          <path d="M446 116L648 292" stroke="#dce9f2" stroke-width="3" opacity="0.85"/>
          <path d="M510 176L488 238M568 220L612 198" stroke="#b8d5e8" stroke-width="2" opacity="0.7"/>
          <circle cx="445" cy="112" r="5" fill="#f3dfc0"/><circle cx="515" cy="100" r="5" fill="#f3dfc0"/><circle cx="585" cy="100" r="5" fill="#f3dfc0"/><circle cx="655" cy="112" r="5" fill="#f3dfc0"/>
        `}
        <rect x="360" y="330" width="76" height="52" fill="#cfc3ad" stroke="#4a3a2c" stroke-width="2"/>
        <rect x="680" y="330" width="78" height="52" fill="#e9dec7" stroke="#5b4631" stroke-width="2"/>
        <text x="860" y="190" text-anchor="middle" fill="#d8be90" font-size="15">TƯỜNG PHÒNG 12</text>
        <rect width="1000" height="562" fill="url(#drLight)"/>
      </svg>`;

    case 'booth':
      return `<svg viewBox="0 0 1000 562" class="scene-svg" role="img" aria-label="Phòng điều khiển">
        <defs><radialGradient id="btLight" cx="50%" cy="38%" r="60%"><stop offset="0%" stop-color="#8ecae6" stop-opacity="0.24"/><stop offset="100%" stop-color="#070a0f" stop-opacity="0.93"/></radialGradient></defs>
        <rect width="1000" height="562" fill="#131921"/>
        <rect x="130" y="70" width="740" height="190" fill="#0d0e12" stroke="#5a6573" stroke-width="6"/>
        <path d="M160 76h120l-20 178H160Z" fill="#52161d" opacity="0.65"/>
        <path d="M840 76H720l20 178h100Z" fill="#52161d" opacity="0.65"/>
        <polygon points="100,320 900,320 960,520 40,520" fill="#2b313a" stroke="#101318" stroke-width="3"/>
        <rect x="210" y="352" width="380" height="92" rx="6" fill="#1b2028" stroke="#7d8a9a" stroke-width="2.5"/>
        ${[0, 1, 2, 3].map((i) => `<rect x="${248 + i * 82}" y="370" width="44" height="56" rx="4" fill="${f.solved_light_sequence ? '#2a4a3a' : '#2f3742'}" stroke="#d8be90" stroke-width="2"/>`).join('')}
        <rect x="640" y="348" width="160" height="92" rx="6" fill="#252c36" stroke="#c45c5c" stroke-width="2"/>
        <text x="720" y="399" text-anchor="middle" fill="#9ed8a2" font-size="18" font-family="monospace">00:13</text>
        <rect x="330" y="458" width="190" height="44" fill="${f.solved_light_sequence ? '#4a3d2d' : '#232830'}" stroke="#c7a576" stroke-width="2"/>
        <text x="425" y="485" text-anchor="middle" fill="#f3dfc0" font-size="12">${f.solved_light_sequence ? 'NGĂN CUE MỞ' : 'NGĂN CUE KHÓA'}</text>
        <rect width="1000" height="562" fill="url(#btLight)"/>
      </svg>`;

    case 'office':
      return `<svg viewBox="0 0 1000 562" class="scene-svg" role="img" aria-label="Văn phòng giám đốc">
        <defs><radialGradient id="ofLight" cx="48%" cy="28%" r="60%"><stop offset="0%" stop-color="#e8c589" stop-opacity="0.32"/><stop offset="100%" stop-color="#0b0909" stop-opacity="0.93"/></radialGradient></defs>
        <rect width="1000" height="562" fill="#221814"/>
        <rect x="0" y="392" width="1000" height="170" fill="#302018"/>
        <rect x="60" y="96" width="210" height="296" fill="#3c281c" stroke="#1e130d" stroke-width="4"/>
        <rect x="78" y="116" width="174" height="72" fill="#4f3525" stroke="#856545" stroke-width="2"/>
        <rect x="78" y="206" width="174" height="72" fill="#4f3525" stroke="#856545" stroke-width="2"/>
        <text x="165" y="158" text-anchor="middle" fill="#e8d4ac" font-size="14">TỦ HỒ SƠ</text>
        <rect x="330" y="310" width="440" height="135" fill="#472d1f" stroke="#1f140d" stroke-width="4"/>
        <rect x="378" y="324" width="132" height="54" fill="#3a2f22" stroke="#d8be90" stroke-width="2"/>
        <rect x="640" y="286" width="76" height="52" rx="8" fill="#1e2228" stroke="#9ea6b3" stroke-width="2"/>
        <text x="678" y="318" text-anchor="middle" fill="#8ecae6" font-size="11">ĐIỆN THOẠI</text>
        <g transform="translate(490,152)">
          <path d="M18 160c5-48 20-70 42-70s38 22 42 70Z" fill="#5e1f27" stroke="#180d0e" stroke-width="3"/>
          <ellipse cx="60" cy="64" rx="20" ry="24" fill="#d4b096" stroke="#261916" stroke-width="2"/>
          <path d="M38 66c0-22 10-32 23-32 13 0 22 11 22 32-5-14-12-18-22-18s-17 4-23 18Z" fill="#8f8b88"/>
          <text x="60" y="142" text-anchor="middle" fill="#f3dfc0" font-size="13">HÒA</text>
        </g>
        ${f.van_arrived ? `
          <g transform="translate(790,192)">
            <path d="M18 190c5-58 20-82 44-82s39 24 44 82Z" fill="#3a2f39" stroke="#120f13" stroke-width="3"/>
            <ellipse cx="62" cy="74" rx="20" ry="24" fill="#dfc1ab" stroke="#241a18" stroke-width="2"/>
            <text x="62" y="160" text-anchor="middle" fill="#e8d4ac" font-size="13">VÂN</text>
          </g>` : ''}
        <rect width="1000" height="562" fill="url(#ofLight)"/>
      </svg>`;

    case 'room13': {
      const beat = state.echoBeat || 1;
      return `<svg viewBox="0 0 1000 562" class="scene-svg" role="img" aria-label="Phòng 13 trong tiếng vọng 00:13">
        <defs><radialGradient id="r13Spot" cx="50%" cy="32%" r="62%"><stop offset="0%" stop-color="#b8e3f5" stop-opacity="${beat === 2 ? '0.45' : '0.32'}"/><stop offset="100%" stop-color="#040b12" stop-opacity="0.96"/></radialGradient></defs>
        <rect width="1000" height="562" fill="#08141f"/>
        <polygon points="0,390 1000,390 1000,562 0,562" fill="#10212e"/>
        <rect x="0" y="0" width="1000" height="390" fill="#14293a"/>
        ${beat < 3 ? `
          <rect x="65" y="128" width="130" height="262" fill="#0a1620" stroke="#8ecae6" stroke-width="2.5"/>
          <text x="130" y="165" text-anchor="middle" fill="#8ecae6" font-size="13">LỐI RA</text>
        ` : `
          <rect x="65" y="128" width="130" height="262" fill="#14293a" stroke="#2c495e" stroke-width="2" stroke-dasharray="6 6"/>
          <text x="130" y="258" text-anchor="middle" fill="#8ecae6" font-size="12" opacity="0.65">Cửa đã biến mất</text>
        `}
        <rect x="405" y="92" width="190" height="225" fill="#1d3546" stroke="#8ecae6" stroke-width="4"/>
        <line x1="418" y1="108" x2="582" y2="296" stroke="#dceff8" stroke-width="2.5" opacity="0.75"/>
        ${beat === 2 ? `
          <g opacity="0.72">
            <path d="M466 300c4-46 16-66 34-66s30 20 34 66Z" fill="#0b151e"/>
            <ellipse cx="500" cy="204" rx="22" ry="26" fill="#0b151e"/>
          </g>
        ` : ''}
        <rect x="330" y="346" width="340" height="104" fill="#1c2f3e" stroke="#8ecae6" stroke-width="2"/>
        <rect x="380" y="310" width="22" height="36" fill="#2c3e4d" stroke="#b8e3f5" stroke-width="1.5"/>
        <circle cx="391" cy="304" r="10" fill="#14222e" stroke="#b8e3f5" stroke-width="1.5"/>
        <rect x="466" y="324" width="66" height="24" rx="3" fill="#263442" stroke="#b8e3f5" stroke-width="1.5"/>
        <rect x="572" y="422" width="58" height="28" rx="3" fill="#d9c39b" stroke="#4d3720" stroke-width="1.5"/>
        <path d="M510 450c56-16 140-4 220-26 42-10 82-22 118-32" fill="none" stroke="#d9f0fa" stroke-width="6" stroke-dasharray="10 8" stroke-linecap="round" opacity="0.85"/>
        <text x="500" y="64" text-anchor="middle" fill="#b8e3f5" font-size="16" letter-spacing="3">PHÒNG 13 — NHỊP ${beat}/3</text>
        <rect width="1000" height="562" fill="url(#r13Spot)"/>
      </svg>`;
    }

    default:
      return '';
  }
}

export function renderMapSvg(unlockedMap, currentSceneId, hasTicket) {
  const nodes = [
    { id: 'exterior', label: 'Ngoài phố', x: 60, y: 245, w: 120, h: 66 },
    { id: 'foyer', label: 'Sảnh', x: 225, y: 245, w: 135, h: 66 },
    { id: 'office', label: 'Văn phòng', x: 225, y: 120, w: 135, h: 66 },
    { id: 'auditorium', label: 'Khán phòng', x: 405, y: 245, w: 150, h: 66 },
    { id: 'backstage', label: 'Hậu trường', x: 600, y: 245, w: 145, h: 66 },
    { id: 'dressing', label: 'Phòng hóa trang', x: 600, y: 120, w: 145, h: 66 },
    { id: 'booth', label: 'Phòng điều khiển', x: 600, y: 365, w: 145, h: 66 },
    { id: 'room13', label: 'Phòng 13', x: 785, y: 120, w: 130, h: 66 },
  ];

  const links = [
    [180, 278, 225, 278],
    [292, 186, 292, 245],
    [360, 278, 405, 278],
    [555, 278, 600, 278],
    [360, 153, 600, 153],
    [672, 186, 672, 245],
    [672, 311, 672, 365],
    [745, 153, 785, 153],
    [480, 311, 600, 398],
  ];

  const linesSvg = links
    .map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8e7a63" stroke-width="3" stroke-dasharray="6 4"/>`)
    .join('');

  const nodesSvg = nodes
    .map((n) => {
      const open = Boolean(unlockedMap[n.id]);
      const active = currentSceneId === n.id;
      const fill = active ? '#7a1f28' : open ? '#24303e' : '#12151a';
      const stroke = active ? '#e8c589' : open ? '#8ecae6' : '#3a404a';
      const textFill = open ? '#f3e8d2' : '#7b828e';
      return `<g class="map-node ${open ? 'unlocked' : 'locked'}" data-scene="${n.id}" tabindex="0" role="button" aria-label="${n.label}">
        <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${active ? 3.5 : 2}"/>
        <text x="${n.x + n.w / 2}" y="${n.y + 38}" text-anchor="middle" fill="${textFill}" font-size="14" font-weight="${active ? 'bold' : 'normal'}">${n.label}</text>
      </g>`;
    })
    .join('');

  const trainBadge = hasTicket
    ? `<g transform="translate(30,365)">
        <rect width="260" height="58" rx="8" fill="#102533" stroke="#8ecae6" stroke-width="2"/>
        <text x="130" y="25" text-anchor="middle" fill="#b8e3f5" font-size="13" font-weight="bold">Đường nối Tập 2: Ga Bạch Liễu</text>
        <text x="130" y="45" text-anchor="middle" fill="#e8c589" font-size="12">Theo vé tàu chuyến cuối • Ghế 13</text>
      </g>`
    : '';

  return `<svg viewBox="0 0 950 460" class="map-svg" role="img" aria-label="Sơ đồ Nhà Hát Màn Đen">
    <rect width="950" height="460" rx="10" fill="#0d1218"/>
    <text x="34" y="44" fill="#d8be90" font-size="20" font-family="'Segoe UI', system-ui, sans-serif" font-weight="700">Bản đồ Nhà Hát Màn Đen</text>
    ${linesSvg}
    ${nodesSvg}
    ${trainBadge}
  </svg>`;
}

// Giao diện tương tác cho 5 câu đố, máy cassette và gợi ý 3 mức (hỗ trợ cả chuột và cảm ứng).
import {
  DEDUCTION_GROUPS,
  EVIDENCE_BY_ID,
  FINAL_QUESTIONS,
  HINTS,
  LIGHT_CUES,
  TAPE_CLIPS,
  TIMELINE_CARDS,
  TIMELINE_SLOTS,
} from './data.js';
import { renderCueIconSvg } from './art.js';
import {
  getFinalSubmissionBlockers,
  validateBlueprint,
  validateDeductionGroups,
  validateFinalSubmission,
  validateLightSequence,
  validateTapeOrder,
  validateTimeline,
} from './state.js';

function renderEvidenceChips(evidenceIds, ownedList) {
  if (!Array.isArray(evidenceIds) || !evidenceIds.length) return '';
  return `<div class="evidence-chips">${evidenceIds
    .map((id) => {
      const ev = EVIDENCE_BY_ID[id];
      if (!ev) return '';
      const owned = ownedList.includes(id);
      return `<span class="ev-chip ${owned ? 'owned' : 'missing'}" title="${owned ? 'Đã thu thập' : 'Chưa thu thập'}">${owned ? '✓' : '○'} ${ev.name}</span>`;
    })
    .join('')}</div>`;
}

function appendHintSection(container, hintKey, state, onChanged) {
  const info = HINTS[hintKey];
  if (!info) return;
  const wrap = document.createElement('div');
  wrap.className = 'hint-inline';
  const opened = Number(state.openedHints[hintKey] || 0);
  const total = info.levels.length;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-sm btn-ghost';
  btn.textContent = opened >= total ? `Đã mở đủ ${total} gợi ý` : `Xem gợi ý (${opened}/${total})`;
  btn.disabled = opened >= total;
  btn.addEventListener('click', () => {
    state.openedHints[hintKey] = Math.min(total, (state.openedHints[hintKey] || 0) + 1);
    onChanged();
    renderLevels();
  });
  wrap.appendChild(btn);

  const list = document.createElement('div');
  wrap.appendChild(list);

  function renderLevels() {
    const count = Number(state.openedHints[hintKey] || 0);
    btn.textContent = count >= total ? `Đã mở đủ ${total} gợi ý` : `Xem gợi ý (${count}/${total})`;
    btn.disabled = count >= total;
    list.innerHTML = info.levels
      .slice(0, count)
      .map((line, i) => `<div class="hint-level-box"><strong>Mức ${i + 1}:</strong> ${line}</div>`)
      .join('');
  }
  renderLevels();
  container.appendChild(wrap);
}

export function renderBlueprintPuzzle(body, ctx) {
  const { state, onSolve, onInspectMirror, onSave } = ctx;
  const off = state.blueprintOffset || { x: 48, y: -32 };

  body.innerHTML = `
    <p class="puzzle-intro">Kéo trực tiếp <strong>Bản vẽ cũ (2009)</strong> trên khung (chuột hoặc chạm) hoặc dùng hai thanh trượt tinh chỉnh sao cho ba mốc <em>Lối vào chính</em>, <em>Góc sân khấu</em> và <em>Cầu thang</em> trùng khít.</p>
    ${renderEvidenceChips(['ev_current_plan', 'ev_old_plan'], state.evidence)}
    ${state.evidence.includes('ev_current_plan') ? '' : '<p class="puzzle-feedback puzzle-prereq-note">Gợi ý: Bạn chưa nhặt <strong>Sơ đồ hiện tại</strong> (Quầy vé — Sảnh); vẫn có thể căn chỉnh bản đối chiếu tại đây.</p>'}
    <div id="bp-viewport" class="blueprint-viewport" aria-label="Vùng kéo căn chỉnh bản vẽ">
      <svg viewBox="0 0 640 360" class="bp-layer" aria-label="Sơ đồ hiện tại">
        <rect x="60" y="70" width="416" height="220" fill="#172a3a" stroke="#8ecae6" stroke-width="2.5"/>
        <text x="268" y="318" text-anchor="middle" fill="#8ecae6" font-size="14">Sơ đồ mới: 12 phòng • 12,8 m</text>
        <circle cx="95" cy="270" r="8" fill="#8ecae6"/>
        <text x="108" y="274" fill="#d7eef8" font-size="12">Lối vào</text>
        <circle cx="95" cy="95" r="8" fill="#8ecae6"/>
        <text x="108" y="99" fill="#d7eef8" font-size="12">Góc sân khấu</text>
        <circle cx="370" cy="270" r="8" fill="#8ecae6"/>
        <text x="383" y="274" fill="#d7eef8" font-size="12">Cầu thang</text>
      </svg>
      <svg id="bp-overlay-svg" viewBox="0 0 640 360" class="bp-layer bp-overlay" style="transform: translate(${off.x}px, ${off.y}px);" aria-label="Bản vẽ cũ 2009">
        <rect x="60" y="70" width="520" height="220" fill="rgba(232,197,137,0.12)" stroke="#e8c589" stroke-width="2.5" stroke-dasharray="7 4"/>
        <g id="bp-secret-reveal" style="${state.flags.solved_blueprint_puzzle ? '' : 'display:none'}">
          <rect x="476" y="70" width="104" height="220" fill="rgba(122,31,40,0.48)" stroke="#f0d9ab" stroke-width="2"/>
          <text x="528" y="176" text-anchor="middle" fill="#f7ecd4" font-size="15" font-weight="bold">PHÒNG 13</text>
          <text x="528" y="198" text-anchor="middle" fill="#e8c589" font-size="12">3,2 m bị xóa</text>
        </g>
        <circle cx="95" cy="270" r="6" fill="none" stroke="#e8c589" stroke-width="2.5"/>
        <circle cx="95" cy="95" r="6" fill="none" stroke="#e8c589" stroke-width="2.5"/>
        <circle cx="370" cy="270" r="6" fill="none" stroke="#e8c589" stroke-width="2.5"/>
      </svg>
    </div>
    <div class="bp-controls">
      <label>Dịch ngang (trái/phải): <span id="bp-x-val">${off.x}</span>px
        <input id="bp-x" type="range" min="-80" max="80" value="${off.x}">
      </label>
      <label>Dịch dọc (lên/xuống): <span id="bp-y-val">${off.y}</span>px
        <input id="bp-y" type="range" min="-60" max="60" value="${off.y}">
      </label>
    </div>
    <div class="row-actions">
      <button id="bp-check" class="btn btn-accent" type="button">Kiểm tra căn chỉnh</button>
      <button id="bp-mirror" class="btn btn-sm ${state.flags.solved_blueprint_puzzle ? 'btn-accent' : 'hidden'}" type="button">Đánh dấu điểm “Gương” → Phòng hóa trang</button>
    </div>
    <div id="bp-feedback" class="puzzle-feedback ${state.flags.solved_blueprint_puzzle ? 'ok' : ''}">
      ${state.flags.solved_blueprint_puzzle ? 'Chênh lệch 16 m − 12,8 m = 3,2 m. Phòng bị thiếu nằm sau mặt gương có vết nứt.' : 'Kéo trực tiếp bản vẽ cũ trên khung hoặc chỉnh thanh trượt để 3 vòng vàng chồng khít lên 3 chấm xanh.'}
    </div>
  `;

  const viewport = body.querySelector('#bp-viewport');
  const overlay = body.querySelector('#bp-overlay-svg');
  const rx = body.querySelector('#bp-x');
  const ry = body.querySelector('#bp-y');
  const xVal = body.querySelector('#bp-x-val');
  const yVal = body.querySelector('#bp-y-val');
  const fb = body.querySelector('#bp-feedback');
  const mirrorBtn = body.querySelector('#bp-mirror');

  const clampInt = (val, min, max) => Math.max(min, Math.min(max, Math.round(val)));

  function applyOffset(x, y) {
    const nx = clampInt(x, -80, 80);
    const ny = clampInt(y, -60, 60);
    rx.value = String(nx);
    ry.value = String(ny);
    state.blueprintOffset = { x: nx, y: ny };
    xVal.textContent = String(nx);
    yVal.textContent = String(ny);
    overlay.style.transform = `translate(${nx}px, ${ny}px)`;
  }

  function updateTransform() {
    applyOffset(Number(rx.value), Number(ry.value));
  }

  let dragStart = null;
  viewport.addEventListener('pointerdown', (e) => {
    dragStart = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: Number(rx.value),
      originY: Number(ry.value),
    };
    viewport.classList.add('is-dragging');
    viewport.setPointerCapture?.(e.pointerId);
  });
  viewport.addEventListener('pointermove', (e) => {
    if (!dragStart || e.pointerId !== dragStart.pointerId) return;
    applyOffset(
      dragStart.originX + (e.clientX - dragStart.startX),
      dragStart.originY + (e.clientY - dragStart.startY)
    );
  });
  const endDrag = (e) => {
    if (!dragStart || (e && e.pointerId !== dragStart.pointerId)) return;
    dragStart = null;
    viewport.classList.remove('is-dragging');
    onSave();
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  rx.addEventListener('input', updateTransform);
  ry.addEventListener('input', updateTransform);

  body.querySelector('#bp-check').addEventListener('click', () => {
    const result = validateBlueprint(Number(rx.value), Number(ry.value));
    fb.textContent = result.message;
    fb.className = `puzzle-feedback ${result.ok ? 'ok' : 'err'}`;
    if (result.ok) {
      body.querySelector('#bp-secret-reveal')?.style.removeProperty('display');
      mirrorBtn.classList.remove('hidden');
      mirrorBtn.classList.add('btn-accent');
      onSolve();
    } else {
      onSave();
    }
  });

  mirrorBtn.addEventListener('click', () => onInspectMirror());
  appendHintSection(body, 'blueprint', state, onSave);
}

export function renderLightPuzzle(body, ctx) {
  const { state, onSolve, onWrong, onSave } = ctx;
  let picked = [...(state.lightSequence || [])];

  body.innerHTML = `
    <p class="puzzle-intro">Chọn 4 thẻ tín hiệu cue theo đúng thứ tự lời nhắc sân khấu để mở khóa ngăn bàn kỹ thuật năm 2013.</p>
    ${renderEvidenceChips(['ev_program'], state.evidence)}
    ${state.evidence.includes('ev_program') ? '' : '<p class="puzzle-feedback puzzle-prereq-note">Gợi ý: Bạn chưa thu thập <strong>Chương trình diễn</strong> (Hàng ghế 4 — Khán phòng) để đối chiếu thứ tự tín hiệu.</p>'}
    <div id="light-cards" class="cue-grid"></div>
    <div id="light-slots" class="cue-slots"></div>
    <div class="row-actions">
      <button id="light-submit" class="btn btn-accent" type="button">Gạt cần kích hoạt chuỗi cue</button>
      <button id="light-reset" class="btn btn-sm" type="button">Xếp lại</button>
    </div>
    <div id="light-feedback" class="puzzle-feedback ${state.flags.solved_light_sequence ? 'ok' : ''}">
      ${state.flags.solved_light_sequence ? 'Ngăn bàn đã mở — bạn đã lấy được Nhật ký ánh sáng đêm 14 rạng sáng 15/11/2013.' : 'Nhấp lần lượt vào 4 thẻ cue (nhấp vào ô bên dưới để gỡ).'}
    </div>
  `;

  const cardsEl = body.querySelector('#light-cards');
  const slotsEl = body.querySelector('#light-slots');
  const fb = body.querySelector('#light-feedback');

  function draw() {
    cardsEl.innerHTML = LIGHT_CUES.map(
      (cue) => `
      <button type="button" class="cue-card ${picked.includes(cue.id) ? 'selected' : ''}" data-cue="${cue.id}">
        ${renderCueIconSvg(cue.id)}
        <strong>${cue.label}</strong>
        <small>${cue.desc}</small>
      </button>`
    ).join('');

    slotsEl.innerHTML = [0, 1, 2, 3]
      .map((idx) => {
        const id = picked[idx];
        const cue = LIGHT_CUES.find((c) => c.id === id);
        return `<button type="button" class="cue-slot" data-slot="${idx}">
          <small>Vị trí ${idx + 1}</small>
          <strong>${cue ? cue.label : '—'}</strong>
        </button>`;
      })
      .join('');

    cardsEl.querySelectorAll('[data-cue]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.cue;
        if (picked.includes(id)) {
          picked = picked.filter((x) => x !== id);
        } else if (picked.length < 4) {
          picked.push(id);
        }
        state.lightSequence = [...picked];
        draw();
      });
    });

    slotsEl.querySelectorAll('[data-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.slot);
        if (idx < picked.length) {
          picked.splice(idx, 1);
          state.lightSequence = [...picked];
          draw();
        }
      });
    });
  }

  draw();
  body.querySelector('#light-reset').addEventListener('click', () => {
    picked = [];
    state.lightSequence = [];
    draw();
  });

  body.querySelector('#light-submit').addEventListener('click', () => {
    const res = validateLightSequence(picked);
    fb.textContent = res.message;
    fb.className = `puzzle-feedback ${res.ok ? 'ok' : 'err'}`;
    if (res.ok) {
      onSolve();
    } else {
      onWrong();
    }
  });

  appendHintSection(body, 'light_sequence', state, onSave);
}

export function renderSoundComparePuzzle(body, ctx) {
  const { state, onPlayFake, onPlayEcho, onSave } = ctx;
  const checks = [
    { done: state.flags.inspected_stage_sound, label: 'Kiểm tra âm phát trên sân khấu' },
    { done: state.flags.inspected_wall_speaker, label: 'Kiểm tra loa tường' },
    { done: state.flags.found_speaker_wire, label: 'Lần dây điện mới sau rèm trái tới loa nhỏ' },
    { done: state.evidence.includes('ev_timer'), label: 'Kiểm tra bộ hẹn giờ sau bàn điều khiển' },
    { done: state.evidence.includes('ev_key_log'), label: 'Kiểm tra sổ giao chìa khóa ở tủ hậu trường' },
  ];

  const fakeBars = [18, 12, 85, 16, 10, 85, 14, 10, 85, 12, 8, 8].map((h) => `<span class="wave-bar" style="height:${h}%"></span>`).join('');
  const echoBars = [24, 52, 68, 44, 78, 92, 64, 86, 54, 74, 48, 30].map((h) => `<span class="wave-bar echo" style="height:${h}%"></span>`).join('');

  body.innerHTML = `
    <p>Phân biệt rõ dấu hiệu âm thanh của <strong>người sống dàn dựng</strong> và <strong>tiếng vọng 00:13</strong> (phụ đề &amp; dạng sóng trực quan luôn hiển thị để không phụ thuộc âm thanh).</p>
    <div class="waveform-box">
      <div class="wave-card">
        <strong>[loa sau rèm] — Ba tiếng gõ giả</strong>
        <div class="wave-bars" aria-label="Biểu đồ 3 nhịp bằng nhau">${fakeBars}</div>
        <p style="font-size:0.86rem;margin:0 0 0.5rem;">Ba tiếng gõ khô, đều nhau, cố định một hướng trái/phải.</p>
        <button id="btn-play-fake" class="btn btn-sm" type="button">Nghe mô phỏng (trái)</button>
      </div>
      <div class="wave-card">
        <strong>[tiếng vọng không rõ nguồn] — 00:13</strong>
        <div class="wave-bars" aria-label="Biểu đồ sóng rộng không cố định">${echoBars}</div>
        <p style="font-size:0.86rem;margin:0 0 0.5rem;">Nhạc nền tắt trước khi ba tiếng gõ vọng lan rộng, không xác định được hướng.</p>
        <button id="btn-play-echo" class="btn btn-sm" type="button">Nghe mô phỏng</button>
      </div>
    </div>
    <div class="note-list">
      ${checks.map((c) => `<div class="note-item ${c.done ? 'revised' : ''}">${c.done ? '✓' : '○'} ${c.label}</div>`).join('')}
    </div>
  `;

  body.querySelector('#btn-play-fake').addEventListener('click', onPlayFake);
  body.querySelector('#btn-play-echo').addEventListener('click', onPlayEcho);
  appendHintSection(body, 'speaker_trace', state, onSave);
}

export function renderCassettePuzzle(body, ctx) {
  const { state, onPlayClick, onSolve, onSave } = ctx;
  let order = [...(state.tapeOrder || [])];

  body.innerHTML = `
    <p>Lắp cuộn băng của Phúc vào máy cassette. Xếp ba đoạn âm thanh đúng thứ tự để nghe rõ câu cuối (mọi bản chép đều hiển thị ngay tại đây; xếp sai không làm mất băng).</p>
    <div id="tape-pool" class="tape-list"></div>
    <div id="tape-chosen" class="puzzle-feedback"></div>
    <div class="row-actions">
      <button id="tape-play" class="btn btn-accent" type="button">Phát theo thứ tự đã xếp</button>
      <button id="tape-reset" class="btn btn-sm" type="button">Xếp lại</button>
    </div>
    <div id="tape-feedback" class="puzzle-feedback ${state.flags.solved_tape ? 'ok' : ''}">
      ${state.flags.solved_tape ? 'Đã giải mã băng ghi âm: “Bạch Liễu. Chuyến cuối. Có một ghế không có tên.”' : 'Nhấp lần lượt các bản ghi theo đúng diễn biến sự kiện.'}
    </div>
  `;

  const pool = body.querySelector('#tape-pool');
  const chosen = body.querySelector('#tape-chosen');
  const fb = body.querySelector('#tape-feedback');

  function draw() {
    pool.innerHTML = ['C', 'A', 'B']
      .map((id) => {
        const clip = TAPE_CLIPS[id];
        const idx = order.indexOf(id);
        return `<button type="button" class="tape-clip-btn" data-clip="${id}">
          <strong>${idx >= 0 ? `#${idx + 1} • ` : ''}${clip.label}</strong> — ${clip.text}
        </button>`;
      })
      .join('');
    chosen.textContent = order.length ? `Thứ tự hiện tại: ${order.map((id) => TAPE_CLIPS[id]?.label || id).join(' → ')}` : 'Chưa chọn đoạn nào.';

    pool.querySelectorAll('[data-clip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.clip;
        onPlayClick();
        order = order.includes(id) ? order.filter((x) => x !== id) : [...order, id];
        state.tapeOrder = [...order];
        draw();
      });
    });
  }

  draw();
  body.querySelector('#tape-reset').addEventListener('click', () => {
    order = [];
    state.tapeOrder = [];
    draw();
  });

  body.querySelector('#tape-play').addEventListener('click', () => {
    onPlayClick();
    const res = validateTapeOrder(order);
    fb.textContent = res.message;
    fb.className = `puzzle-feedback ${res.ok ? 'ok' : 'err'}`;
    if (res.ok) onSolve();
    else onSave();
  });

  appendHintSection(body, 'tape', state, onSave);
}

export function renderTimelinePuzzle(body, ctx) {
  const { state, onSolve, onSave } = ctx;
  const slots = { ...(state.timelineSlots || {}) };
  let activeCardId = null;

  body.innerHTML = `
    <p>Chọn một <strong>thẻ sự kiện</strong> bên dưới, rồi bấm vào <strong>mốc thời gian</strong> tương ứng đêm 14 rạng sáng 15/11/2013 để gắn (hoặc bấm lại mốc để gỡ). Hỗ trợ chuột, chạm và bàn phím.</p>
    <div class="tl-pool-label">Kho thẻ sự kiện:</div>
    <div id="timeline-pool" class="tl-card-pool" role="group" aria-label="Thẻ sự kiện"></div>
    <div id="timeline-list" class="tl-slot-list"></div>
    <div class="row-actions">
      <button id="tl-check" class="btn btn-accent" type="button">Xác nhận dòng thời gian</button>
      <button id="tl-clear" class="btn btn-sm" type="button">Gỡ tất cả</button>
    </div>
    <div id="tl-feedback" class="puzzle-feedback ${state.flags.solved_timeline ? 'ok' : ''}">
      ${state.flags.solved_timeline ? 'Dòng thời gian đã chính xác.' : 'Mẹo: Đối chiếu chip vật chứng dưới từng mốc; đừng suy đoán điều chưa có bằng chứng trực tiếp.'}
    </div>
  `;

  const poolEl = body.querySelector('#timeline-pool');
  const listEl = body.querySelector('#timeline-list');
  const fb = body.querySelector('#tl-feedback');

  function findSlotForCard(cardId) {
    return Object.entries(slots).find(([, val]) => val === cardId)?.[0] || null;
  }

  function draw() {
    poolEl.innerHTML = TIMELINE_CARDS.map((card) => {
      const assignedTime = findSlotForCard(card.id);
      const isActive = activeCardId === card.id;
      return `<button type="button" class="tl-card-btn ${isActive ? 'active' : ''} ${assignedTime ? 'assigned' : ''}" data-card="${card.id}" aria-pressed="${isActive}">
        <span>${card.label}</span>
        ${assignedTime ? `<small class="tl-card-tag">${assignedTime}</small>` : ''}
      </button>`;
    }).join('');

    listEl.innerHTML = TIMELINE_SLOTS.map((slot) => {
      const pickedId = slots[slot.time];
      const pickedCard = TIMELINE_CARDS.find((c) => c.id === pickedId);
      const ready = Boolean(activeCardId);
      return `<div class="timeline-row ${ready ? 'awaiting' : ''}">
        <div class="tl-row-head">
          <div><strong>${slot.time}</strong> — <small>${slot.note}</small></div>
          <div class="tl-row-actions">
            <button type="button" class="tl-slot-btn ${pickedCard ? 'filled' : ''}" data-slot-time="${slot.time}">
              ${pickedCard ? pickedCard.label : (ready ? 'Bấm để gắn thẻ đang chọn' : '— Chưa gắn sự kiện —')}
            </button>
            ${pickedCard ? `<button type="button" class="btn btn-sm btn-ghost tl-remove-btn" data-remove-time="${slot.time}" aria-label="Gỡ sự kiện khỏi mốc ${slot.time}">Gỡ</button>` : ''}
          </div>
        </div>
        ${renderEvidenceChips(slot.evidenceIds, state.evidence)}
      </div>`;
    }).join('');

    poolEl.querySelectorAll('[data-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.card;
        activeCardId = activeCardId === id ? null : id;
        draw();
      });
    });

    listEl.querySelectorAll('[data-slot-time]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const time = btn.dataset.slotTime;
        if (activeCardId) {
          // Gỡ thẻ này khỏi mốc cũ nếu đã gắn nơi khác
          for (const key of Object.keys(slots)) {
            if (slots[key] === activeCardId) delete slots[key];
          }
          slots[time] = activeCardId;
          activeCardId = null;
          state.timelineSlots = { ...slots };
          onSave();
        } else if (slots[time]) {
          activeCardId = slots[time];
          delete slots[time];
          state.timelineSlots = { ...slots };
          onSave();
        }
        draw();
      });
    });

    listEl.querySelectorAll('[data-remove-time]').forEach((btn) => {
      btn.addEventListener('click', () => {
        delete slots[btn.dataset.removeTime];
        state.timelineSlots = { ...slots };
        onSave();
        draw();
      });
    });
  }

  draw();

  body.querySelector('#tl-clear').addEventListener('click', () => {
    for (const key of Object.keys(slots)) delete slots[key];
    activeCardId = null;
    state.timelineSlots = {};
    onSave();
    draw();
  });

  body.querySelector('#tl-check').addEventListener('click', () => {
    const res = validateTimeline(slots);
    fb.textContent = res.message;
    fb.className = `puzzle-feedback ${res.ok ? 'ok' : 'err'}`;
    if (res.ok) onSolve();
    else onSave();
  });

  appendHintSection(body, 'timeline', state, onSave);
}

export function renderDeductionBoard(body, ctx) {
  const { state, onGroupsSolved, onFinalSolved, onOpenTimeline, onGoOffice, onSave } = ctx;
  const groups = { ...(state.deductionGroups || {}) };
  const answers = { ...(state.finalAnswers || {}) };

  function renderPrereqBanner() {
    const groupOk = validateDeductionGroups(groups).ok;
    const checks = [
      { ok: Boolean(state.flags.solved_timeline), label: 'Hoàn thành Dòng thời gian đêm 14 rạng sáng 15/11/2013', action: 'timeline' },
      { ok: groupOk, label: 'Ghép đúng 4 nhóm chứng cứ (Phần A)', action: null },
      { ok: Boolean(state.flags.confronted_hoa), label: 'Đối chất bà Hòa tại Văn phòng giám đốc', action: 'office' },
    ];
    const allOk = checks.every((c) => c.ok);
    return `<div class="prereq-box ${allOk ? 'ok' : ''}">
      <div class="prereq-title"><strong>Điều kiện bắt buộc để ghi Kết luận cuối:</strong></div>
      <div class="prereq-list">
        ${checks.map((c) => `<div class="prereq-item ${c.ok ? 'done' : 'pending'}">
          <span>${c.ok ? '✓' : '✗'} ${c.label}</span>
          ${!c.ok && c.action === 'timeline' ? '<button type="button" class="btn btn-sm btn-primary" data-jump="timeline">Mở Dòng thời gian</button>' : ''}
          ${!c.ok && c.action === 'office' && state.flags.unlocked_backstage ? '<button type="button" class="btn btn-sm btn-primary" data-jump="office">Tới Văn phòng</button>' : ''}
        </div>`).join('')}
      </div>
    </div>`;
  }

  function renderBody() {
    const blockers = getFinalSubmissionBlockers({ ...state, deductionGroups: groups });
    const groupRes = validateDeductionGroups(groups);

    body.innerHTML = `
      <div id="prereq-container">${renderPrereqBanner()}</div>

      <h3 style="color:var(--amber);margin:0.9rem 0 0.5rem;">Phần A — Ghép 4 nhóm vật chứng</h3>
      ${DEDUCTION_GROUPS.map((g) => `
        <div class="deduction-block">
          <div class="deduction-head"><strong>${g.title}:</strong> ${g.question}</div>
          ${renderEvidenceChips(g.evidenceIds, state.evidence)}
          <div class="choice-card-list" role="radiogroup" aria-label="${g.title}">
            ${g.options.map((opt) => {
              const selected = groups[g.id] === opt.value;
              return `<button type="button" role="radio" aria-checked="${selected}" class="choice-card ${selected ? 'selected' : ''}" data-group="${g.id}" data-value="${opt.value}">
                ${opt.label}
              </button>`;
            }).join('')}
          </div>
        </div>
      `).join('')}
      <button id="dg-check" class="btn btn-primary" type="button">Kiểm tra 4 nhóm vật chứng</button>
      <div id="dg-feedback" class="puzzle-feedback ${state.flags.solved_deduction_groups && groupRes.ok ? 'ok' : ''}">
        ${state.flags.solved_deduction_groups && groupRes.ok ? 'Bốn nhóm vật chứng đã khớp logic.' : 'Chọn kết luận phù hợp cho Khoa, Hòa, Vân và Phúc.'}
      </div>

      <h3 style="color:var(--amber);margin:1.2rem 0 0.5rem;">Phần B — Kết luận cuối Tập 1</h3>
      ${FINAL_QUESTIONS.map((q) => `
        <div class="deduction-block">
          <div class="deduction-head">${q.prompt}</div>
          <div class="choice-card-list compact" role="radiogroup" aria-label="${q.prompt}">
            ${q.options.map((opt) => {
              const selected = answers[q.id] === opt.value;
              return `<button type="button" role="radio" aria-checked="${selected}" class="choice-card ${selected ? 'selected' : ''}" data-final="${q.id}" data-value="${opt.value}">
                ${opt.label}
              </button>`;
            }).join('')}
          </div>
        </div>
      `).join('')}
      <div class="row-actions">
        <button id="fq-submit" class="btn btn-accent" type="button" aria-disabled="${blockers.length > 0}">Ghi kết luận &amp; Khép Hồ Sơ Tập 1</button>
      </div>
      <div id="fq-feedback" class="puzzle-feedback ${state.flags.submitted_final_deduction ? 'ok' : ''}">
        ${state.flags.submitted_final_deduction
          ? 'Đã niêm phong kết luận Tập 1.'
          : blockers.length
            ? `Đang khóa nút kết thúc — còn thiếu: ${blockers.join('; ')}.`
            : 'Đã đủ điều kiện bắt buộc. Bấm “Ghi kết luận & Khép Hồ Sơ Tập 1” để niêm phong hồ sơ.'}
      </div>
    `;

    body.querySelectorAll('[data-jump="timeline"]').forEach((btn) => {
      btn.addEventListener('click', onOpenTimeline);
    });
    body.querySelectorAll('[data-jump="office"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (onGoOffice) onGoOffice();
      });
    });

    body.querySelectorAll('[data-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gId = btn.dataset.group;
        groups[gId] = btn.dataset.value;
        state.deductionGroups = { ...groups };
        state.flags.solved_deduction_groups = validateDeductionGroups(groups).ok;
        onSave();
        renderBody();
      });
    });

    body.querySelectorAll('[data-final]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qId = btn.dataset.final;
        answers[qId] = btn.dataset.value;
        state.finalAnswers = { ...answers };
        onSave();
        renderBody();
      });
    });

    const dgFb = body.querySelector('#dg-feedback');
    body.querySelector('#dg-check').addEventListener('click', () => {
      const res = validateDeductionGroups(groups);
      state.flags.solved_deduction_groups = res.ok;
      dgFb.textContent = res.message;
      dgFb.className = `puzzle-feedback ${res.ok ? 'ok' : 'err'}`;
      if (res.ok) onGroupsSolved();
      else onSave();
      body.querySelector('#prereq-container').innerHTML = renderPrereqBanner();
      body.querySelectorAll('[data-jump="timeline"]').forEach((b) => b.addEventListener('click', onOpenTimeline));
      body.querySelectorAll('[data-jump="office"]').forEach((b) => b.addEventListener('click', () => onGoOffice && onGoOffice()));
    });

    const fqFb = body.querySelector('#fq-feedback');
    body.querySelector('#fq-submit').addEventListener('click', () => {
      const res = validateFinalSubmission({ ...state, deductionGroups: groups }, answers);
      fqFb.textContent = res.message;
      fqFb.className = `puzzle-feedback ${res.ok ? 'ok' : 'err'}`;
      if (res.ok) onFinalSolved();
      else onSave();
    });

    appendHintSection(body, 'deduction', state, onSave);
  }

  renderBody();
}

// Giao diện tương tác cho 5 câu đố Tập 2 — Ga Bạch Liễu (hỗ trợ chuột, cảm ứng và bàn phím).
import {
  EP2_DEDUCTION_GROUPS,
  EP2_EVIDENCE_BY_ID,
  EP2_FINAL_QUESTIONS,
  EP2_HINTS,
  EP2_RADIO_BANDS,
  EP2_SIGNAL_STEPS,
  EP2_TICKET_AUDIT_CHECKS,
  EP2_TIMELINE_CARDS,
  EP2_TIMELINE_SLOTS,
} from './data.js';
import { renderEp2TicketAuditSvg } from './art.js';
import {
  getEp2FinalSubmissionBlockers,
  validateEp2DeductionGroups,
  validateEp2FinalSubmission,
  validateEp2RadioTuning,
  validateEp2SignalCircuit,
  validateEp2TicketAudit,
  validateEp2Timeline,
} from './state.js';

function renderEvidenceChips(evidenceIds, ownedList) {
  if (!Array.isArray(evidenceIds) || !evidenceIds.length) return '';
  return `<div class="evidence-chips">${evidenceIds
    .map((id) => {
      const ev = EP2_EVIDENCE_BY_ID[id];
      if (!ev) return '';
      const owned = ownedList.includes(id);
      return `<span class="ev-chip ${owned ? 'owned' : 'missing'}" title="${owned ? 'Đã thu thập' : 'Chưa thu thập'}">${owned ? '✓' : '○'} ${ev.name}</span>`;
    })
    .join('')}</div>`;
}

function appendHintSection(container, hintKey, state, onChanged) {
  const info = EP2_HINTS[hintKey];
  if (!info) return;
  const wrap = document.createElement('div');
  wrap.className = 'hint-inline';
  const opened = Number(state.openedHints[hintKey] || 0);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-sm btn-ghost';
  btn.textContent = opened >= 3 ? 'Đã mở đủ 3 gợi ý' : `Xem gợi ý (${opened}/3)`;
  btn.disabled = opened >= 3;
  btn.addEventListener('click', () => {
    state.openedHints[hintKey] = Math.min(3, (state.openedHints[hintKey] || 0) + 1);
    onChanged();
    renderLevels();
  });
  wrap.appendChild(btn);

  const list = document.createElement('div');
  wrap.appendChild(list);

  function renderLevels() {
    const count = Number(state.openedHints[hintKey] || 0);
    btn.textContent = count >= 3 ? 'Đã mở đủ 3 gợi ý' : `Xem gợi ý (${count}/3)`;
    btn.disabled = count >= 3;
    list.innerHTML = info.levels
      .slice(0, count)
      .map((line, i) => `<div class="hint-level-box"><strong>Mức ${i + 1}:</strong> ${line}</div>`)
      .join('');
  }
  renderLevels();
  container.appendChild(wrap);
}

// Câu đố 1: Đối chiếu vé ghế 13 với kìm bấm BL-02
export function renderEp2TicketAuditPuzzle(body, ctx) {
  const { state, onSolve, onSave } = ctx;
  const answers = { ...(state.ticketAuditAnswers || {}) };

  function draw() {
    body.innerHTML = `
      <p>So sánh <strong>ảnh chụp vé ghế 13</strong> (bàn giao từ Tập 1) với mẫu lỗ cắt của <strong>kìm bấm vé BL-02</strong> tại Ga Bạch Liễu.</p>
      <div class="ep2-audit-visual">${renderEp2TicketAuditSvg()}</div>
      ${EP2_TICKET_AUDIT_CHECKS.map((check) => `
        <div class="deduction-block">
          <div class="deduction-head"><strong>${check.title}</strong></div>
          <div class="choice-card-list" role="radiogroup" aria-label="${check.title}">
            ${check.options.map((opt) => {
              const selected = answers[check.id] === opt.value;
              return `<button type="button" role="radio" aria-checked="${selected}" class="choice-card ${selected ? 'selected' : ''}" data-audit="${check.id}" data-value="${opt.value}">
                ${opt.label}
              </button>`;
            }).join('')}
          </div>
        </div>
      `).join('')}
      <div class="row-actions">
        <button id="audit-submit" class="btn btn-accent" type="button">Xác nhận kết quả đối chiếu</button>
      </div>
      <div id="audit-feedback" class="puzzle-feedback ${state.flags.solved_ticket_audit ? 'ok' : ''}">
        ${state.flags.solved_ticket_audit
          ? 'Đã xác nhận: vé ghế 13 của Phúc chưa từng qua kìm bấm BL-02 tại Ga Bạch Liễu.'
          : 'Chọn đáp án phù hợp cho từng mục kiểm chứng rồi bấm xác nhận (thử lại không giới hạn).'}
      </div>
    `;

    body.querySelectorAll('[data-audit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        answers[btn.dataset.audit] = btn.dataset.value;
        state.ticketAuditAnswers = { ...answers };
        onSave();
        draw();
      });
    });

    const fb = body.querySelector('#audit-feedback');
    body.querySelector('#audit-submit').addEventListener('click', () => {
      const res = validateEp2TicketAudit(answers);
      fb.textContent = res.message;
      fb.className = `puzzle-feedback ${res.ok ? 'ok' : 'err'}`;
      if (res.ok) onSolve();
      else onSave();
    });

    appendHintSection(body, 'ticket_audit', state, onSave);
  }

  draw();
}

// Câu đố 2: Khôi phục mạch tín hiệu & mở hộc thép lưu phiếu 2013
export function renderEp2SignalCircuitPuzzle(body, ctx) {
  const { state, onSolve, onWrong, onSave } = ctx;
  let picked = [...(state.signalSequence || [])];

  function drawTrackDiagram() {
    const hasStep = (id) => picked.includes(id);
    return `<svg viewBox="0 0 640 120" class="ep2-circuit-svg" aria-label="Sơ đồ mạch đường ray Ga Bạch Liễu">
      <rect width="640" height="120" rx="8" fill="#0d1520" stroke="#3c4f63"/>
      <line x1="40" y1="36" x2="600" y2="36" stroke="${hasStep('power_cut') ? '#5fa87f' : '#58697a'}" stroke-width="4"/>
      <text x="48" y="26" fill="#d9e4ee" font-size="11">Ray 1 (chuyến thật 00:52)</text>
      <line x1="40" y1="84" x2="600" y2="84" stroke="${hasStep('track2_sensor') ? '#8ecae6' : '#58697a'}" stroke-width="4" stroke-dasharray="${hasStep('track2_sensor') ? '0' : '8 6'}"/>
      <text x="48" y="106" fill="${hasStep('track2_sensor') ? '#b8e3f5' : '#94a3b8'}" font-size="11">Ray 2 (cảm biến 00:13)</text>
      <rect x="260" y="54" width="120" height="24" rx="5" fill="${hasStep('relay_lock') ? '#1f4d43' : '#262f3b'}" stroke="${hasStep('relay_lock') ? '#8ecae6' : '#8e7a63'}"/>
      <text x="320" y="70" text-anchor="middle" fill="#f3ebdd" font-size="11">${hasStep('relay_lock') ? 'Rơ-le: 00:13' : 'Rơ-le: chờ'}</text>
      <rect x="490" y="48" width="96" height="32" rx="5" fill="${hasStep('release_drawer') ? '#5b3c1f' : '#212731'}" stroke="${hasStep('release_drawer') ? '#e8c589' : '#64748b'}"/>
      <text x="538" y="68" text-anchor="middle" fill="#f3ebdd" font-size="11">${hasStep('release_drawer') ? 'Hộc thép: MỞ' : 'Hộc thép: KHÓA'}</text>
    </svg>`;
  }

  function draw() {
    body.innerHTML = `
      <p>Gạt đúng trình tự <strong>4 công tắc mạch ghi</strong> để tách nguồn chính, đọc cảm biến ray số 2 năm 2013 và mở hộc thép lưu phiếu dưới bảng điều khiển.</p>
      ${drawTrackDiagram()}
      <div class="cue-grid">
        ${EP2_SIGNAL_STEPS.map((step) => `
          <button type="button" class="cue-card ${picked.includes(step.id) ? 'selected' : ''}" data-step="${step.id}">
            <strong>${picked.includes(step.id) ? `#${picked.indexOf(step.id) + 1} • ` : ''}${step.label}</strong>
            <small>${step.desc}</small>
          </button>
        `).join('')}
      </div>
      <div class="cue-slots">
        ${[0, 1, 2, 3].map((idx) => {
          const step = EP2_SIGNAL_STEPS.find((s) => s.id === picked[idx]);
          return `<button type="button" class="cue-slot" data-slot="${idx}">
            <small>Bước ${idx + 1}</small>
            <strong>${step ? step.label : '—'}</strong>
          </button>`;
        }).join('')}
      </div>
      <div class="row-actions">
        <button id="sig-submit" class="btn btn-accent" type="button">Đóng mạch kiểm tra</button>
        <button id="sig-reset" class="btn btn-sm" type="button">Xếp lại</button>
      </div>
      <div id="sig-feedback" class="puzzle-feedback ${state.flags.solved_signal_circuit ? 'ok' : ''}">
        ${state.flags.solved_signal_circuit
          ? 'Hộc thép đã mở chốt — bạn có thể lấy Nhật ký cảm biến ray 2013 và Phiếu lưu cất dòng #13.'
          : 'Bấm lần lượt 4 công tắc theo thứ tự hợp lý (bấm vào ô bên dưới để gỡ).'}
      </div>
    `;

    body.querySelectorAll('[data-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.step;
        if (picked.includes(id)) picked = picked.filter((x) => x !== id);
        else if (picked.length < 4) picked.push(id);
        state.signalSequence = [...picked];
        onSave();
        draw();
      });
    });

    body.querySelectorAll('[data-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.slot);
        if (idx < picked.length) {
          picked.splice(idx, 1);
          state.signalSequence = [...picked];
          onSave();
          draw();
        }
      });
    });

    body.querySelector('#sig-reset').addEventListener('click', () => {
      picked = [];
      state.signalSequence = [];
      onSave();
      draw();
    });

    const fb = body.querySelector('#sig-feedback');
    body.querySelector('#sig-submit').addEventListener('click', () => {
      const res = validateEp2SignalCircuit(picked);
      fb.textContent = res.message;
      fb.className = `puzzle-feedback ${res.ok ? 'ok' : 'err'}`;
      if (res.ok) onSolve();
      else onWrong();
    });

    appendHintSection(body, 'signal_circuit', state, onSave);
  }

  draw();
}

// Câu đố 3: Dò tần số Đài Khuya trên đài thu không pin
export function renderEp2RadioTuningPuzzle(body, ctx) {
  const { state, onPlayStatic, onSolve, onSave } = ctx;
  let band = state.radioBand || 'am_day';
  let freq = Number.isFinite(Number(state.radioFreq)) ? Number(state.radioFreq) : 88.5;

  function signalStrength() {
    if (band !== 'fm_night') return 0.12;
    const dist = Math.abs(freq - 91.3);
    return Math.max(0.14, 1 - Math.min(dist / 6, 0.86));
  }

  function renderWaveBars() {
    const strength = signalStrength();
    return Array.from({ length: 16 }, (_, i) => {
      const base = strength > 0.9 ? 28 + Math.sin(i * 0.8) * 50 + 18 : 16 + ((i * 19 + Math.round(freq * 10)) % 56) * (1 - strength * 0.35);
      const h = Math.max(12, Math.min(96, Math.round(base)));
      return `<span class="wave-bar ${strength > 0.9 ? 'echo' : ''}" style="height:${h}%"></span>`;
    }).join('');
  }

  function draw() {
    body.innerHTML = `
      <p>Dùng <strong>mã tần số sau mặt phiếu hành khách</strong> để dò đúng sóng trên chiếc đài không pin. Sóng trực quan và phụ đề luôn hiển thị — không bắt buộc phải bật âm thanh.</p>
      <div class="ep2-radio-panel">
        <div class="ep2-radio-bands" role="radiogroup" aria-label="Chọn băng sóng">
          ${EP2_RADIO_BANDS.map((b) => `
            <button type="button" role="radio" aria-checked="${band === b.id}" class="tab-btn ${band === b.id ? 'active' : ''}" data-band="${b.id}">${b.label}</button>
          `).join('')}
        </div>
        <div class="ep2-radio-readout">
          <strong id="radio-freq-display">${freq.toFixed(1)} MHz</strong>
          <span class="ep2-radio-band-label">${EP2_RADIO_BANDS.find((b) => b.id === band)?.label || ''}</span>
        </div>
        <div class="wave-bars ep2-radio-wave" id="radio-wave" aria-label="Cường độ tín hiệu">${renderWaveBars()}</div>
        <div class="ep2-radio-controls">
          <button id="radio-down" class="btn btn-sm" type="button" aria-label="Giảm 0.1 MHz">−0.1</button>
          <input id="radio-slider" type="range" min="88.0" max="108.0" step="0.1" value="${freq.toFixed(1)}" aria-label="Thanh dò tần số">
          <button id="radio-up" class="btn btn-sm" type="button" aria-label="Tăng 0.1 MHz">+0.1</button>
        </div>
        <div class="row-actions">
          <button id="radio-lock" class="btn btn-accent" type="button">Bắt sóng &amp; Giải mã tín hiệu</button>
          <button id="radio-listen" class="btn btn-sm" type="button">Nghe nhiễu sóng</button>
        </div>
      </div>
      <div id="radio-feedback" class="puzzle-feedback ${state.flags.solved_radio_tuning ? 'ok' : ''}">
        ${state.flags.solved_radio_tuning
          ? '[FM 91.3 — Kênh Đêm] “...đèn đỏ không dừng được chuyến này... hãy tìm phòng máy đã mất điện... Đài Khuya...”'
          : 'Gợi ý: xem lại mặt sau Phiếu hành khách thu được dưới bàn trong Toa tàu cuối.'}
      </div>
    `;

    const display = body.querySelector('#radio-freq-display');
    const slider = body.querySelector('#radio-slider');
    const wave = body.querySelector('#radio-wave');
    const fb = body.querySelector('#radio-feedback');

    function updateFreq(nextVal) {
      freq = Math.max(88.0, Math.min(108.0, Math.round(nextVal * 10) / 10));
      state.radioBand = band;
      state.radioFreq = freq;
      display.textContent = `${freq.toFixed(1)} MHz`;
      slider.value = freq.toFixed(1);
      wave.innerHTML = renderWaveBars();
    }

    body.querySelectorAll('[data-band]').forEach((btn) => {
      btn.addEventListener('click', () => {
        band = btn.dataset.band;
        state.radioBand = band;
        onSave();
        draw();
      });
    });

    slider.addEventListener('input', (e) => updateFreq(Number(e.target.value)));
    body.querySelector('#radio-down').addEventListener('click', () => { updateFreq(freq - 0.1); onSave(); });
    body.querySelector('#radio-up').addEventListener('click', () => { updateFreq(freq + 0.1); onSave(); });
    body.querySelector('#radio-listen').addEventListener('click', onPlayStatic);

    body.querySelector('#radio-lock').addEventListener('click', () => {
      onPlayStatic();
      const res = validateEp2RadioTuning(band, freq);
      fb.textContent = res.message;
      fb.className = `puzzle-feedback ${res.ok ? 'ok' : 'err'}`;
      if (res.ok) onSolve();
      else onSave();
    });

    appendHintSection(body, 'radio_tuning', state, onSave);
  }

  draw();
}

// Câu đố 4: Dòng thời gian 6 mốc tại Ga Bạch Liễu
export function renderEp2TimelinePuzzle(body, ctx) {
  const { state, onSolve, onSave } = ctx;
  const slots = { ...(state.timelineSlots || {}) };
  let activeCardId = null;

  body.innerHTML = `
    <p>Chọn một <strong>thẻ sự kiện</strong> rồi bấm vào <strong>mốc thời gian</strong> tương ứng (tách bạch rõ sự kiện đêm 14 rạng sáng 15/11/2013 và việc kéo cần S-2 năm 2026).</p>
    <div class="tl-pool-label">Kho thẻ sự kiện:</div>
    <div id="ep2-tl-pool" class="tl-card-pool" role="group" aria-label="Thẻ sự kiện Tập 2"></div>
    <div id="ep2-tl-list" class="tl-slot-list"></div>
    <div class="row-actions">
      <button id="ep2-tl-check" class="btn btn-accent" type="button">Xác nhận dòng thời gian</button>
      <button id="ep2-tl-clear" class="btn btn-sm" type="button">Gỡ tất cả</button>
    </div>
    <div id="ep2-tl-feedback" class="puzzle-feedback ${state.flags.solved_timeline ? 'ok' : ''}">
      ${state.flags.solved_timeline ? 'Dòng thời gian Ga Bạch Liễu đã chính xác.' : 'Mẹo: Tuyệt đối không đồng nhất dòng #13 bị xóa với Phúc khi chưa đủ chứng cứ.'}
    </div>
  `;

  const poolEl = body.querySelector('#ep2-tl-pool');
  const listEl = body.querySelector('#ep2-tl-list');
  const fb = body.querySelector('#ep2-tl-feedback');

  function findSlotForCard(cardId) {
    return Object.entries(slots).find(([, val]) => val === cardId)?.[0] || null;
  }

  function draw() {
    poolEl.innerHTML = EP2_TIMELINE_CARDS.map((card) => {
      const assignedTime = findSlotForCard(card.id);
      const isActive = activeCardId === card.id;
      return `<button type="button" class="tl-card-btn ${isActive ? 'active' : ''} ${assignedTime ? 'assigned' : ''}" data-card="${card.id}" aria-pressed="${isActive}">
        <span>${card.label}</span>
        ${assignedTime ? `<small class="tl-card-tag">${assignedTime}</small>` : ''}
      </button>`;
    }).join('');

    listEl.innerHTML = EP2_TIMELINE_SLOTS.map((slot) => {
      const pickedId = slots[slot.time];
      const pickedCard = EP2_TIMELINE_CARDS.find((c) => c.id === pickedId);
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
  body.querySelector('#ep2-tl-clear').addEventListener('click', () => {
    for (const key of Object.keys(slots)) delete slots[key];
    activeCardId = null;
    state.timelineSlots = {};
    onSave();
    draw();
  });

  body.querySelector('#ep2-tl-check').addEventListener('click', () => {
    const res = validateEp2Timeline(slots);
    fb.textContent = res.message;
    fb.className = `puzzle-feedback ${res.ok ? 'ok' : 'err'}`;
    if (res.ok) onSolve();
    else onSave();
  });

  appendHintSection(body, 'timeline', state, onSave);
}

// Câu đố 5: Bảng suy luận cuối Tập 2 (khóa thật 5 điều kiện)
export function renderEp2DeductionBoard(body, ctx) {
  const { state, onGroupsSolved, onFinalSolved, onOpenTimeline, onOpenRadio, onGoPlatform, onGoOffice, onSave } = ctx;
  const groups = { ...(state.deductionGroups || {}) };
  const answers = { ...(state.finalAnswers || {}) };

  function renderPrereqBanner() {
    const groupOk = validateEp2DeductionGroups(groups).ok;
    const checks = [
      { ok: Boolean(state.flags.solved_timeline), label: 'Hoàn thành Dòng thời gian tại ga', action: 'timeline', btn: 'Mở Dòng thời gian' },
      { ok: groupOk, label: 'Ghép đúng 4 nhóm chứng cứ (Phần A)', action: null },
      { ok: Boolean(state.flags.confronted_linh), label: 'Đối chất Linh ở Sân ga', action: 'platform', btn: 'Tới Sân ga' },
      { ok: Boolean(state.flags.confronted_minh), label: 'Đối chất ông Minh ở Phòng trực ga', action: 'office', btn: 'Tới Phòng trực', requireInterior: true },
      { ok: Boolean(state.flags.solved_radio_tuning), label: 'Giải mã tần số FM 91.3 trên đài thu sóng', action: 'radio', btn: 'Mở Đài thu sóng' },
    ];
    const allOk = checks.every((c) => c.ok);
    return `<div class="prereq-box ${allOk ? 'ok' : ''}">
      <div class="prereq-title"><strong>Điều kiện bắt buộc để khép Hồ Sơ Tập 2:</strong></div>
      <div class="prereq-list">
        ${checks.map((c) => `<div class="prereq-item ${c.ok ? 'done' : 'pending'}">
          <span>${c.ok ? '✓' : '✗'} ${c.label}</span>
          ${!c.ok && c.action && (!c.requireInterior || state.flags.unlocked_interior)
            ? `<button type="button" class="btn btn-sm btn-primary" data-jump="${c.action}">${c.btn}</button>`
            : ''}
        </div>`).join('')}
      </div>
    </div>`;
  }

  function bindJumpButtons() {
    body.querySelectorAll('[data-jump="timeline"]').forEach((b) => b.addEventListener('click', onOpenTimeline));
    body.querySelectorAll('[data-jump="platform"]').forEach((b) => b.addEventListener('click', onGoPlatform));
    body.querySelectorAll('[data-jump="office"]').forEach((b) => b.addEventListener('click', onGoOffice));
    body.querySelectorAll('[data-jump="radio"]').forEach((b) => b.addEventListener('click', onOpenRadio));
  }

  function renderBody() {
    const blockers = getEp2FinalSubmissionBlockers({ ...state, deductionGroups: groups });
    const groupRes = validateEp2DeductionGroups(groups);

    body.innerHTML = `
      <div id="ep2-prereq-container">${renderPrereqBanner()}</div>

      <h3 style="color:var(--amber);margin:0.9rem 0 0.5rem;">Phần A — Ghép 4 nhóm chứng cứ tại ga</h3>
      ${EP2_DEDUCTION_GROUPS.map((g) => `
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
      <button id="ep2-dg-check" class="btn btn-primary" type="button">Kiểm tra 4 nhóm chứng cứ</button>
      <div id="ep2-dg-feedback" class="puzzle-feedback ${state.flags.solved_deduction_groups && groupRes.ok ? 'ok' : ''}">
        ${state.flags.solved_deduction_groups && groupRes.ok ? 'Bốn nhóm chứng cứ tại ga đã khớp logic.' : 'Chọn kết luận phù hợp cho Linh, Tùng, Minh và hiện tượng 00:13.'}
      </div>

      <h3 style="color:var(--amber);margin:1.2rem 0 0.5rem;">Phần B — Kết luận cuối Tập 2</h3>
      ${EP2_FINAL_QUESTIONS.map((q) => `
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
        <button id="ep2-fq-submit" class="btn btn-accent" type="button" aria-disabled="${blockers.length > 0}">Ghi kết luận &amp; Khép Hồ Sơ Tập 2</button>
      </div>
      <div id="ep2-fq-feedback" class="puzzle-feedback ${state.flags.submitted_final_deduction ? 'ok' : ''}">
        ${state.flags.submitted_final_deduction
          ? 'Đã niêm phong kết luận Tập 2.'
          : blockers.length
            ? `Đang khóa nút kết thúc — còn thiếu: ${blockers.join('; ')}.`
            : 'Đã đủ điều kiện bắt buộc. Bấm “Ghi kết luận & Khép Hồ Sơ Tập 2” để niêm phong hồ sơ.'}
      </div>
    `;

    bindJumpButtons();

    body.querySelectorAll('[data-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        groups[btn.dataset.group] = btn.dataset.value;
        state.deductionGroups = { ...groups };
        state.flags.solved_deduction_groups = validateEp2DeductionGroups(groups).ok;
        onSave();
        renderBody();
      });
    });

    body.querySelectorAll('[data-final]').forEach((btn) => {
      btn.addEventListener('click', () => {
        answers[btn.dataset.final] = btn.dataset.value;
        state.finalAnswers = { ...answers };
        onSave();
        renderBody();
      });
    });

    const dgFb = body.querySelector('#ep2-dg-feedback');
    body.querySelector('#ep2-dg-check').addEventListener('click', () => {
      const res = validateEp2DeductionGroups(groups);
      state.flags.solved_deduction_groups = res.ok;
      dgFb.textContent = res.message;
      dgFb.className = `puzzle-feedback ${res.ok ? 'ok' : 'err'}`;
      if (res.ok) onGroupsSolved();
      else onSave();
      body.querySelector('#ep2-prereq-container').innerHTML = renderPrereqBanner();
      bindJumpButtons();
    });

    const fqFb = body.querySelector('#ep2-fq-feedback');
    body.querySelector('#ep2-fq-submit').addEventListener('click', () => {
      const res = validateEp2FinalSubmission({ ...state, deductionGroups: groups }, answers);
      fqFb.textContent = res.message;
      fqFb.className = `puzzle-feedback ${res.ok ? 'ok' : 'err'}`;
      if (res.ok) onFinalSolved();
      else onSave();
    });

    appendHintSection(body, 'deduction', state, onSave);
  }

  renderBody();
}

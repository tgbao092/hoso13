// Nối hội thoại & tương tác thật ở Sảnh từ js/data.js và js/state.js (không sửa 2 file gốc).
import { CHARACTERS, DIALOGUES, EVIDENCE, EVIDENCE_BY_ID, INTRO_TEXT, SCENES } from '../data.js';
import { NOTE_CERTAINTY_LABELS, addEvidence, addNote, addTestimony, canConfrontKhoa, getSceneLockHint, upsertNote } from '../state.js';
import { isDoorUnlocked } from './doors.js';
import { setActiveKhoaTalking } from './entities/khoa.js';

const KHOA_REMINDER = '“Khán phòng đã mở. Trước khi bạn vào trong, chiếc đồng hồ ở sảnh vừa kêu một tiếng.”';
const KHOA_SUMMARY = 'Khoa thừa nhận đã gửi hồ sơ vì sợ đợt cải tạo tuần tới phá tường, báo có tiếng gõ và tiếng nói sau rèm.';
const KHOA_WAITING = '“Tôi đã giao chìa khóa khu công cộng rồi. Bạn cứ tự kiểm tra quanh nhà hát.”';
const KHOA_POST_CONFRONT = '“Tôi đã rút nguồn loa và nhận phần dàn dựng trong hồ sơ. Phần còn lại lúc 00:13 không phải do tôi tạo ra — bạn cứ tự đối chiếu bằng vật chứng.”';
const KHOA_CONFRONT_SUMMARY = 'Thú nhận dàn dựng ba tiếng gõ và dãy đèn đầu để ép bên lưu trữ tới trước đợt cải tạo. Vẫn phải chịu trách nhiệm thao túng hiện trường; khẳng định không tạo tiếng vọng 00:13.';
const KHOA_CONFRONT_NOTE = 'Khoa thú nhận dựng tiếng gõ và dãy đèn đầu (hồ sơ ghi nhận trách nhiệm, không mặc định đáng tin). Phần tiếng vọng 00:13 vẫn chưa được giải thích bằng thiết bị của Khoa.';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createEvidenceCardNode(
  evidenceId,
  { extraCaption = null, extraActions = [], closeLabel = 'Tiếp tục quan sát', onClose = null, audio = null } = {}
) {
  const ev = EVIDENCE_BY_ID[evidenceId];
  if (!ev) return null;

  const body = el('div', 'foyer-evidence-card');
  body.appendChild(el('p', 'foyer-meta', `${ev.category} • ${ev.location}`));
  body.appendChild(el('p', 'foyer-body-text', ev.text));
  if (extraCaption) {
    const sub = el('p', 'foyer-caption');
    sub.appendChild(el('strong', null, `${extraCaption.source} `));
    sub.appendChild(document.createTextNode(extraCaption.text));
    body.appendChild(sub);
  }
  const actions = el('div', 'foyer-modal-actions');
  for (const act of extraActions) {
    const btn = el('button', `btn ${act.cls || 'btn-accent'}`, act.label);
    btn.type = 'button';
    btn.addEventListener('click', () => {
      audio?.playUiClick?.();
      act.onClick?.();
    });
    actions.appendChild(btn);
  }
  const closeBtn = el('button', 'btn btn-primary', closeLabel);
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => {
    audio?.playUiClick?.();
    onClose?.();
  });
  actions.appendChild(closeBtn);
  body.appendChild(actions);
  return { ev, body };
}

export function createFoyerInteractions({
  getState,
  onStateChange,
  audio,
  showToast,
  showKhoaBubble,
  openModal,
  closeModal,
  navigateToRoom = null,
  scheduleTimeout = (fn, ms) => window.setTimeout(fn, ms),
}) {
  let khoaModalActive = false;
  let khoaModalSwitching = false;
  let khoaModalObserver = null;

  const stopKhoaDialogue = () => {
    khoaModalObserver?.disconnect();
    khoaModalObserver = null;
    if (khoaModalActive) {
      khoaModalActive = false;
      setActiveKhoaTalking(false);
    }
  };

  const openKhoaModal = (title, body) => {
    khoaModalSwitching = true;
    khoaModalActive = true;
    setActiveKhoaTalking(true);
    openModal(title, body);
    khoaModalSwitching = false;

    if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
      khoaModalObserver?.disconnect();
      const backdrop = document.getElementById('modal-backdrop');
      const modalBody = document.getElementById('modal-body');
      if (backdrop || modalBody) {
        khoaModalObserver = new MutationObserver(() => {
          if (khoaModalSwitching || !khoaModalActive) return;
          const hidden = !backdrop || backdrop.classList.contains('hidden');
          const replaced = Boolean(modalBody && body && !modalBody.contains(body));
          if (hidden || replaced) stopKhoaDialogue();
        });
        if (backdrop) {
          khoaModalObserver.observe(backdrop, { attributes: true, attributeFilter: ['class'] });
        }
        if (modalBody) {
          khoaModalObserver.observe(modalBody, { childList: true });
        }
      }
    }
  };

  const openEvidenceCard = (evidenceId, extraCaption = null) => {
    const card = createEvidenceCardNode(evidenceId, {
      extraCaption,
      audio,
      onClose: closeModal,
    });
    if (!card) return;
    openModal(card.ev.name, card.body);
  };

  const openInfoCard = (title, meta, paragraphs, buttonLabel = 'Đóng', { onModalOpen = openModal, onCloseExtra = null } = {}) => {
    const body = el('div', 'foyer-evidence-card');
    if (meta) body.appendChild(el('p', 'foyer-meta', meta));
    for (const text of paragraphs) {
      body.appendChild(el('p', 'foyer-body-text', text));
    }
    const actions = el('div', 'foyer-modal-actions');
    const closeBtn = el('button', 'btn btn-primary', buttonLabel);
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => {
      audio?.playUiClick?.();
      onCloseExtra?.();
      closeModal();
    });
    actions.appendChild(closeBtn);
    body.appendChild(actions);
    onModalOpen(title, body);
  };

  const playDialogueSteps = (title, lines, onDone, { onModalOpen = openKhoaModal } = {}) => {
    let index = 0;

    const renderStep = () => {
      const line = lines[index];
      const speaker = CHARACTERS[line.speaker]?.name || line.speaker;
      const isLast = index === lines.length - 1;

      const body = el('div', 'foyer-dialogue');
      const header = el('div', 'foyer-dialogue-head');
      header.appendChild(el('span', 'foyer-speaker', speaker));
      header.appendChild(el('span', 'foyer-step', `${index + 1}/${lines.length}`));
      body.appendChild(header);
      body.appendChild(el('p', 'foyer-line', line.text));

      const actions = el('div', 'foyer-modal-actions');
      const nextBtn = el('button', 'btn btn-primary', isLast ? 'Kết thúc hội thoại' : 'Tiếp theo');
      nextBtn.type = 'button';
      nextBtn.addEventListener('click', () => {
        audio?.playUiClick?.();
        if (!isLast) {
          index += 1;
          renderStep();
          return;
        }
        onDone?.();
      });
      actions.appendChild(nextBtn);
      body.appendChild(actions);

      onModalOpen(title, body);
    };

    renderStep();
  };

  const openKhoaDialogue = () => {
    const state = getState();
    if (!state.flags.talked_to_khoa) {
      playDialogueSteps('Khoa — Sảnh', DIALOGUES.khoa_intro, () => {
        state.flags.talked_to_khoa = true;
        addTestimony(state, 'khoa_intro', CHARACTERS.khoa.name, KHOA_SUMMARY, false);
        addNote(state, 'note_khoa_intro', KHOA_SUMMARY, 'Lời khai đầu', 'testimony');
        onStateChange?.();
        audio?.playClockChime?.();
        stopKhoaDialogue();
        closeModal();
        showKhoaBubble?.(KHOA_REMINDER, 5600);
      });
      return;
    }

    if (canConfrontKhoa(state) && !state.flags.confronted_khoa) {
      const body = el('div', 'foyer-evidence-card');
      body.appendChild(el('p', 'foyer-meta', CHARACTERS.khoa.name));
      body.appendChild(el('p', 'foyer-body-text', KHOA_WAITING));

      const actions = el('div', 'foyer-modal-actions');
      const confrontBtn = el('button', 'btn btn-accent', 'Đối chất Khoa');
      confrontBtn.type = 'button';
      confrontBtn.addEventListener('click', () => {
        audio?.playUiClick?.();
        playDialogueSteps('Đối chất Khoa — Sảnh', DIALOGUES.khoa_confront, () => {
          state.flags.confronted_khoa = true;
          const testimonyId = state.testimonies.some((t) => t.id === 'khoa_intro') ? 'khoa_intro' : 'test_khoa_1';
          addTestimony(state, testimonyId, CHARACTERS.khoa.name, KHOA_CONFRONT_SUMMARY, true);
          upsertNote(state, 'note_khoa_confess', KHOA_CONFRONT_NOTE, 'Lời khai', 'testimony');
          onStateChange?.();
          showToast?.('Khoa giao chìa khóa Kho hậu trường.');
          stopKhoaDialogue();
          closeModal();
        });
      });
      const closeBtn = el('button', 'btn btn-primary', 'Đóng');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', () => {
        audio?.playUiClick?.();
        stopKhoaDialogue();
        closeModal();
      });
      actions.append(confrontBtn, closeBtn);
      body.appendChild(actions);
      openKhoaModal('Khoa — Sảnh', body);
      return;
    }

    if (state.flags.confronted_khoa) {
      openInfoCard('Khoa — Sảnh', CHARACTERS.khoa.name, [KHOA_POST_CONFRONT], 'Đóng', {
        onModalOpen: openKhoaModal,
        onCloseExtra: stopKhoaDialogue,
      });
      return;
    }

    showKhoaBubble?.(KHOA_REMINDER, 5200);
  };

  const handleInteract = (target) => {
    const id = target?.id;
    const state = getState();
    if (!id || !state) return;

    switch (id) {
      case 'foyer_khoa':
        audio?.playUiClick?.();
        openKhoaDialogue();
        return;

      case 'foyer_clock': {
        const isFirst = !state.flags.inspected_clock;
        audio?.playClockChime?.();
        addEvidence(state, 'ev_clock');
        state.flags.inspected_clock = true;
        addNote(state, 'note_clock', 'Đồng hồ sảnh dừng đúng 00:13. Lớp bụi phủ kín viền kính, không có dấu tháo kim hay chỉnh gần đây.', 'Thời gian', 'confirmed');
        onStateChange?.();
        // Không bật heard_first_echo ở Sảnh (theo canon, tiếng vọng đầu thuộc Khán phòng)
        if (isFirst) {
          scheduleTimeout(() => audio?.playEcho0013?.(), 1000);
        }
        openEvidenceCard('ev_clock', {
          source: '[âm thanh đồng hồ]',
          text: 'Đồng hồ kêu một tiếng khô khốc dù kim không hề nhúc nhích.',
        });
        return;
      }

      case 'foyer_notice': {
        audio?.playUiClick?.();
        state.flags.checked_notice_board = true;
        addNote(
          state,
          'note_notice_board',
          'Thông báo cải tạo Nhà Hát Màn Đen vào tuần tới — đội thi công sẽ đập vách khu hậu trường.',
          'Sảnh',
          'confirmed'
        );
        onStateChange?.();
        openInfoCard('Bảng thông báo cải tạo', 'Sảnh • Thông báo cải tạo', [
          INTRO_TEXT,
          'Thông báo dán vội trên bảng gỗ: đội cải tạo sẽ vào công trường tuần tới, dự kiến tháo dỡ và đập vách khu hậu trường.',
        ]);
        return;
      }

      case 'foyer_ticket': {
        audio?.playUiClick?.();
        state.flags.checked_ticket_desk = true;
        onStateChange?.();
        const hasPlan = state.evidence.includes('ev_current_plan');
        const notes = [
          SCENES.foyer.subtitle + '.',
          'Khung song sắt khóa kín, trên mặt bệ gỗ phủ bụi còn hằn dấu khung cũ.',
        ];
        if (!hasPlan) {
          notes.push('Ở mép phải mặt bệ gỗ có một tờ sơ đồ hiện tại còn sót lại.');
        }
        openInfoCard('Quầy vé', 'Sảnh • Cánh phải', notes);
        return;
      }

      case 'ev_current_plan': {
        audio?.playUiClick?.();
        addEvidence(state, 'ev_current_plan');
        addNote(
          state,
          'note_current_plan',
          'Trên quầy vé có vết hình chữ nhật của tấm bảng cũ bị lấy đi. Sơ đồ hiện tại ghi 12 phòng hóa trang (12,8 m).',
          'Hồ sơ',
          'confirmed'
        );
        onStateChange?.();
        openEvidenceCard('ev_current_plan');
        return;
      }

      case 'door_foyer_to_office': {
        if (!isDoorUnlocked('door_foyer_to_office', state)) {
          audio?.playLockedDoor?.();
          showToast?.(`Cửa Văn phòng đang khóa chốt trong. ${getSceneLockHint(state, 'office')}`);
        } else {
          navigateToRoom?.('office', 'office_from_foyer');
        }
        return;
      }

      case 'door_foyer_to_ext':
        audio?.playLockedDoor?.();
        showToast?.('Bên ngoài là phố đêm Vọng Lâm. Hồ sơ Nhà Hát Màn Đen chưa thể khép lại khi chưa tìm ra sự thật bên trong.');
        return;

      case 'door_foyer_to_aud':
        audio?.playUiClick?.();
        showToast?.('Cánh cửa đôi đỏ dẫn vào Khán phòng.');
        return;

      default:
        return;
    }
  };

  const renderSimpleListModal = (type) => {
    const state = getState();
    if (!state) return;

    const body = el('div', 'foyer-list-modal');
    if (type === 'evidence') {
      body.appendChild(
        el('p', 'foyer-meta', `Đã thu thập ${state.evidence.length}/${EVIDENCE.length} vật chứng`)
      );
      if (state.evidence.length === 0) {
        body.appendChild(el('p', 'foyer-body-text', 'Chưa thu thập vật chứng nào ở Sảnh.'));
      } else {
        const list = el('ul', 'foyer-list');
        for (const id of state.evidence) {
          const ev = EVIDENCE_BY_ID[id];
          if (!ev) continue;
          const li = el('li', 'foyer-list-item');
          li.appendChild(el('strong', null, ev.name));
          li.appendChild(el('p', null, ev.text));
          list.appendChild(li);
        }
        body.appendChild(list);
      }
      openModal('Vật chứng', body);
      return;
    }

    if (type === 'notebook') {
      body.appendChild(el('p', 'foyer-meta', `${state.notes.length} ghi chú trong hồ sơ`));
      if (state.notes.length === 0) {
        body.appendChild(
          el('p', 'foyer-body-text', 'Hãy nói chuyện với Khoa và kiểm tra đồng hồ, bảng thông báo hoặc sơ đồ.')
        );
      } else {
        const list = el('ul', 'foyer-list');
        for (const note of state.notes) {
          const li = el('li', 'foyer-list-item');
          const certainty = NOTE_CERTAINTY_LABELS[note.certainty] || 'Ghi chú';
          li.appendChild(el('strong', null, `${note.tag} • ${certainty}`));
          li.appendChild(el('p', null, note.text));
          list.appendChild(li);
        }
        body.appendChild(list);
      }
      openModal('Sổ tay điều tra', body);
      return;
    }

    if (type === 'map') {
      body.appendChild(el('p', 'foyer-meta', 'Phạm vi Chặng 1 — Greybox Sảnh'));
      body.appendChild(
        el(
          'p',
          'foyer-body-text',
          'Hiện tại chỉ khu vực Sảnh đã được dựng 3D. Các cửa sang Ngoài phố, Khán phòng và Văn phòng sẽ mở khi dựng các chặng tiếp theo.'
        )
      );
      openModal('Bản đồ', body);
    }
  };

  return { handleInteract, renderSimpleListModal };
}

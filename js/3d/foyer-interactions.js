// Nối hội thoại & tương tác thật ở Sảnh từ js/data.js và js/state.js (không sửa 2 file gốc).
import { CHARACTERS, DIALOGUES, EVIDENCE, EVIDENCE_BY_ID, INTRO_TEXT, SCENES } from '../data.js';
import { NOTE_CERTAINTY_LABELS, addEvidence, addNote, addTestimony, getSceneLockHint } from '../state.js';
import { isDoorUnlocked } from './doors.js';

const KHOA_REMINDER = '“Khán phòng đã mở. Trước khi bạn vào trong, chiếc đồng hồ ở sảnh vừa kêu một tiếng.”';
const KHOA_SUMMARY = 'Khoa thừa nhận đã gửi hồ sơ vì sợ đợt cải tạo tuần tới phá tường, báo có tiếng gõ và tiếng nói sau rèm.';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createFoyerInteractions({
  getState,
  onStateChange,
  audio,
  showToast,
  openModal,
  closeModal,
  scheduleTimeout = (fn, ms) => window.setTimeout(fn, ms),
}) {
  const openEvidenceCard = (evidenceId, extraCaption = null) => {
    const ev = EVIDENCE_BY_ID[evidenceId];
    if (!ev) return;

    const body = el('div', 'foyer-evidence-card');
    body.appendChild(el('p', 'foyer-meta', `${ev.category} • ${ev.location}`));
    body.appendChild(el('p', 'foyer-body-text', ev.text));
    if (extraCaption) {
      const sub = el('p', 'foyer-caption');
      sub.appendChild(el('strong', null, `${extraCaption.source} `));
      sub.appendChild(document.createTextNode(extraCaption.text));
      body.appendChild(sub);
    }
    const proves = el('p', 'foyer-proves');
    proves.appendChild(el('strong', null, 'Ý nghĩa hồ sơ: '));
    proves.appendChild(document.createTextNode(ev.proves));
    body.appendChild(proves);

    const actions = el('div', 'foyer-modal-actions');
    const closeBtn = el('button', 'btn btn-primary', 'Tiếp tục quan sát');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => {
      audio?.playUiClick?.();
      closeModal();
    });
    actions.appendChild(closeBtn);
    body.appendChild(actions);

    openModal(ev.name, body);
  };

  const openInfoCard = (title, meta, paragraphs, buttonLabel = 'Đóng') => {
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
      closeModal();
    });
    actions.appendChild(closeBtn);
    body.appendChild(actions);
    openModal(title, body);
  };

  const openKhoaDialogue = () => {
    const state = getState();
    if (state.flags.talked_to_khoa) {
      const body = el('div', 'foyer-dialogue');
      body.appendChild(el('div', 'foyer-speaker', CHARACTERS.khoa.name));
      body.appendChild(el('p', 'foyer-line', KHOA_REMINDER));
      const actions = el('div', 'foyer-modal-actions');
      const closeBtn = el('button', 'btn btn-primary', 'Rời khỏi hội thoại');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', () => {
        audio?.playUiClick?.();
        closeModal();
      });
      actions.appendChild(closeBtn);
      body.appendChild(actions);
      openModal('Khoa — Sảnh', body);
      return;
    }

    const lines = DIALOGUES.khoa_intro;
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
        state.flags.talked_to_khoa = true;
        addTestimony(state, 'khoa_intro', CHARACTERS.khoa.name, KHOA_SUMMARY, false);
        addNote(state, 'note_khoa_intro', KHOA_SUMMARY, 'Lời khai đầu', 'testimony');
        onStateChange?.();
        audio?.playClockChime?.();
        showToast?.(`Khoa: ${KHOA_REMINDER}`);
        openInfoCard(
          'Khoa — Nhắc lại',
          'Chương 1 • Sảnh',
          [KHOA_REMINDER],
          'Tiếp tục điều tra'
        );
      });
      actions.appendChild(nextBtn);
      body.appendChild(actions);

      openModal('Khoa — Sảnh', body);
    };

    renderStep();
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
        addNote(state, 'note_clock', EVIDENCE_BY_ID.ev_clock.proves, 'Thời gian', 'confirmed');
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
        openInfoCard('Bảng thông báo cải tạo', 'Sảnh • 14/11/2026', [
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
          EVIDENCE_BY_ID.ev_current_plan.proves,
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
          audio?.playUiClick?.();
          showToast?.(`Khu vực ${SCENES.office.name} chưa dựng ở Chặng 1.`);
        }
        return;
      }

      case 'door_foyer_to_ext':
        audio?.playUiClick?.();
        showToast?.(`Khu vực ${SCENES.exterior.name} chưa dựng ở Chặng 1.`);
        return;

      case 'door_foyer_to_aud':
        audio?.playUiClick?.();
        showToast?.(`Khu vực ${SCENES.auditorium.name} chưa dựng ở Chặng 1.`);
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
          li.appendChild(el('p', null, ev.proves));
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

// Tương tác & hội thoại canon cho Văn phòng giám đốc 3D (đọc nguyên văn từ js/data.js và js/state.js).
import { CHARACTERS, DIALOGUES } from '../data.js';
import {
  addEvidence,
  addNote,
  addTestimony,
  canConfrontHoa,
  canOpenDeductionBoard,
  getDeductionBoardMissingSteps,
  upsertNote,
} from '../state.js';
import { isDoorUnlocked } from './doors.js';
import { createEvidenceCardNode } from './foyer-interactions.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createOfficeInteractions({
  getState,
  getActiveRoom,
  getPlayerPosition,
  onStateChange,
  audio,
  showToast,
  openModal,
  closeModal,
  openBlueprintModal,
  navigateToRoom,
  scheduleTimeout = (fn, ms) => window.setTimeout(fn, ms),
}) {
  const localTimers = new Set();

  const clearLocalTimer = (id) => {
    if (localTimers.delete(id)) window.clearTimeout(id);
  };

  const trackTimeout = (fn, ms) => {
    let id = null;
    id = scheduleTimeout(() => {
      localTimers.delete(id);
      fn();
    }, ms);
    localTimers.add(id);
    return id;
  };

  const playPhoneRing = () => {
    audio?.unlock?.();
    audio?.emitSubtitle?.(
      '[điện thoại bàn]',
      'Chuông điện thoại bàn vang lên rồi đầu dây bên kia nhấc máy.',
      'directional',
      1600
    );
    const graph = audio?.getAudioGraph?.();
    const ctx = graph?.ctx;
    const masterGain = graph?.masterGain;
    if (!ctx || !masterGain || ctx.state !== 'running') return;

    const vol = (graph.getSfxGain?.() ?? 0.65) * 0.22;
    if (vol <= 0.001) return;

    // Hai hồi chuông bàn cổ ngắn.
    const base = ctx.currentTime + 0.02;
    for (const offset of [0, 0.36]) {
      for (const freq of [780, 1020]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, base + offset);
        gain.gain.setValueAtTime(0.001, base + offset);
        gain.gain.linearRampToValueAtTime(vol * 0.5, base + offset + 0.02);
        gain.gain.setValueAtTime(vol * 0.42, base + offset + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, base + offset + 0.24);
        osc.connect(gain).connect(masterGain);
        osc.start(base + offset);
        osc.stop(base + offset + 0.26);
      }
    }
  };

  const openEvidenceCard = (evidenceId, { extraActions = [], closeLabel = 'Tiếp tục quan sát' } = {}) => {
    const card = createEvidenceCardNode(evidenceId, {
      extraActions,
      closeLabel,
      audio,
      onClose: () => closeModal?.({ resumeLock: true }),
    });
    if (!card) return;
    openModal?.(card.ev.name, card.body);
  };

  const openSpeakerLine = (title, speakerId, text, actions = []) => {
    const speaker = CHARACTERS[speakerId]?.name || speakerId;
    const body = el('div', 'foyer-evidence-card');
    body.appendChild(el('p', 'foyer-meta', speaker));
    body.appendChild(el('p', 'foyer-body-text', text));

    const actWrap = el('div', 'foyer-modal-actions');
    for (const act of actions) {
      const btn = el('button', `btn ${act.cls || 'btn-sm'}`, act.label);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        audio?.playUiClick?.();
        act.onClick?.();
      });
      actWrap.appendChild(btn);
    }
    const closeBtn = el('button', 'btn btn-primary', 'Đóng');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => {
      audio?.playUiClick?.();
      closeModal?.({ resumeLock: true });
    });
    actWrap.appendChild(closeBtn);
    body.appendChild(actWrap);
    openModal?.(title, body);
  };

  const playDialogueModal = (title, lines, onDone = null) => {
    if (!Array.isArray(lines) || lines.length === 0) {
      onDone?.();
      return;
    }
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
        closeModal?.({ resumeLock: true });
        onDone?.();
      });
      actions.appendChild(nextBtn);
      body.appendChild(actions);

      openModal?.(title, body);
    };

    renderStep();
  };

  const handleHoaClick = () => {
    const state = getState?.();
    if (!state) return;

    if (!state.flags.talked_to_hoa) {
      playDialogueModal('Bà Hòa — Văn phòng giám đốc', DIALOGUES.hoa_first, () => {
        state.flags.talked_to_hoa = true;
        addTestimony(
          state,
          'test_hoa_1',
          'Hòa',
          'Khai đêm 14 rạng sáng 15/11/2013 chỉ là sự cố điện và Phúc rời thị trấn trước khi mất điện.'
        );
        onStateChange?.();
      });
      return;
    }

    const actions = [];
    if (state.flags.found_old_plan) {
      actions.push({
        label: 'Hỏi về bản vẽ cũ (phòng 13)',
        cls: 'btn-sm',
        onClick: () => playDialogueModal('Bà Hòa — Bản vẽ cũ', DIALOGUES.hoa_old_plan),
      });
    }
    if (state.flags.found_hhoa_letter) {
      actions.push({
        label: 'Hỏi về thư niêm phong',
        cls: 'btn-sm',
        onClick: () => playDialogueModal('Bà Hòa — Thư niêm phong', DIALOGUES.hoa_letter),
      });
    }
    if (canConfrontHoa(state) && !state.flags.confronted_hoa) {
      actions.push({
        label: 'Buộc Hòa đối chất',
        cls: 'btn-sm btn-accent',
        onClick: () => {
          playDialogueModal('Đối chất bà Hòa', DIALOGUES.hoa_confront, () => {
            state.flags.confronted_hoa = true;
            addTestimony(
              state,
              'test_hoa_1',
              'Hòa',
              'Thừa nhận nghe giọng nói qua đường liên lạc khi nguồn tắt, bịt phòng 13 và sửa hồ sơ vì sợ. Nỗi sợ không xóa trách nhiệm che giấu suốt 13 năm. Không biết về vé tàu.',
              true
            );
            upsertNote(
              state,
              'note_hoa_confront',
              'Hòa đối diện hậu quả việc sửa hồ sơ và giấu khu vực bịt kín trước đợt cải tạo. Nỗi sợ năm 2013 giải thích động cơ, không miễn trách nhiệm.',
              'Lời khai',
              'testimony'
            );
            onStateChange?.();
            if (canOpenDeductionBoard(state)) {
              showToast?.('Đã hoàn tất điều tra! Bảng suy luận cuối tập đã mở.');
            } else {
              const missing = getDeductionBoardMissingSteps(state);
              showToast?.(`Đã đối chất bà Hòa! Hoàn tất thêm để mở Bảng suy luận: ${missing.join('; ')}.`);
            }
          });
        },
      });
    }

    openSpeakerLine(
      'Bà Hòa — Văn phòng giám đốc',
      'hoa',
      state.flags.confronted_hoa
        ? '“Tôi đã chọn nói dối vì sợ cánh cửa ấy mở lại, và tôi chịu trách nhiệm về việc sửa hồ sơ. Tôi thực sự không biết Phúc có vé tàu đi Bạch Liễu.”'
        : '“Tôi không nói thêm khi bên lưu trữ chưa đưa đủ chứng cứ.”',
      actions
    );
  };

  const handleVanClick = ({ viaPhone = false } = {}) => {
    const state = getState?.();
    if (!state) return;
    const hasSchedule = state.evidence.includes('ev_rehearsal_schedule');
    const hasPhoto = state.evidence.includes('ev_cast_photo');

    if (!state.flags.talked_to_van_phone) {
      if (viaPhone) playPhoneRing();
      const firstLines = hasSchedule ? DIALOGUES.van_first : DIALOGUES.van_first_no_schedule;
      const runCall = () => {
        playDialogueModal(viaPhone ? 'Điện thoại — Bà Vân' : 'Bà Vân — Văn phòng giám đốc', firstLines, () => {
          state.flags.talked_to_van_phone = true;
          addTestimony(
            state,
            'test_van_1',
            'Vân',
            hasSchedule
              ? 'Lời khai đầu: nói rời trước nửa đêm; khi nghe nhắc lịch tập 00:10 thì nói chỉ ở lại lấy áo khoác.'
              : 'Lời khai đầu: nói đã rời nhà hát trước nửa đêm và chỉ nghe loáng thoáng tiếng gọi nghĩ từ loa.'
          );
          if (hasSchedule) {
            state.flags.van_arrived = true;
            getActiveRoom?.()?.setVanArrived?.(true, { playerPosition: getPlayerPosition?.() });
            showToast?.('Sau khi nghe nhắc lịch tập, bà Vân đồng ý đến nhà hát.');
          }
          onStateChange?.();
        });
      };
      if (viaPhone) {
        trackTimeout(runCall, 220);
      } else {
        runCall();
      }
      return;
    }

    if (hasSchedule && !state.flags.van_arrived) {
      if (viaPhone) playPhoneRing();
      state.flags.van_arrived = true;
      getActiveRoom?.()?.setVanArrived?.(true, { playerPosition: getPlayerPosition?.() });
      showToast?.('Bạn gọi lại bằng lịch tập lúc 00:10 — bà Vân đã tới văn phòng.');
      onStateChange?.();
    }

    if (hasSchedule && hasPhoto && !state.flags.interviewed_van_again) {
      playDialogueModal('Đối chiếu lời khai — Bà Vân', DIALOGUES.van_confront, () => {
        state.flags.interviewed_van_again = true;
        addTestimony(
          state,
          'test_van_1',
          'Vân',
          'Sửa lời khai từ lịch tập 00:10 và ảnh đội diễn: nghe Phúc gọi (~00:17), thấy Phúc bước qua cánh cửa lạ (~00:20). Không biết tên phòng, không thấy bên trong và không biết chuyện sau 00:26.',
          true
        );
        upsertNote(
          state,
          'note_van_revised',
          'Vân phân biệt rõ: nghe gọi khoảng 00:17, thấy Phúc qua cánh cửa khoảng 00:20. Giới hạn trí nhớ: không biết tên phòng hay số phận Phúc sau 00:26.',
          'Lời khai',
          'testimony'
        );
        showToast?.('Đã có lời khai sửa đổi của Vân về Phúc và phòng 13!');
        onStateChange?.();
      });
      return;
    }

    if (state.flags.interviewed_van_again) {
      openSpeakerLine(
        'Bà Vân — Văn phòng giám đốc',
        'van',
        '“Tôi chỉ biết cánh cửa đóng lại lúc 00:20, rồi 00:26 điện sáng lên. Phúc không quay ra.”'
      );
      return;
    }

    openSpeakerLine(
      viaPhone ? 'Điện thoại bàn cũ' : 'Bà Vân — Văn phòng giám đốc',
      'investigator',
      'Cần cả Lịch tập có chữ Vân và Ảnh đội diễn (ở Phòng hóa trang) để thuyết phục bà Vân nói sự thật.'
    );
  };

  const handleInteract = (target) => {
    const id = target?.id;
    const state = getState?.();
    if (!id || !state) return;

    switch (id) {
      case 'ev_old_plan': {
        audio?.playUiClick?.();
        state.flags.found_old_plan = true;
        addEvidence(state, 'ev_old_plan');
        addNote(
          state,
          'note_old_plan',
          'Bản vẽ cũ có 13 phòng hóa trang, hành lang dài 16 m (bản mới 12,8 m).',
          'Hồ sơ',
          'confirmed'
        );
        onStateChange?.();
        openEvidenceCard('ev_old_plan', {
          extraActions: [
            {
              label: 'Mở câu đố căn bản vẽ',
              cls: 'btn-accent',
              onClick: () => {
                closeModal?.({ resumeLock: false });
                openBlueprintModal?.();
              },
            },
          ],
        });
        return;
      }

      case 'ev_hoa_letter': {
        audio?.playUiClick?.();
        state.flags.found_hhoa_letter = true;
        addEvidence(state, 'ev_hoa_letter');
        addNote(
          state,
          'note_hoa_letter',
          'Hòa ký lệnh xây kín cửa phụ sau phòng hóa trang và xóa ký hiệu phòng 13 khỏi hồ sơ công khai.',
          'Hồ sơ lưu trữ',
          'confirmed'
        );
        onStateChange?.();
        openEvidenceCard('ev_hoa_letter');
        return;
      }

      case 'ev_seal_record': {
        audio?.playUiClick?.();
        addEvidence(state, 'ev_seal_record');
        addNote(
          state,
          'note_seal_record',
          'Biên bản niêm phong khu phụ sau phòng hóa trang ngay sau đêm Phúc mất tích, có chữ ký trực tiếp của giám đốc Hòa, không kèm lý do an toàn cụ thể.',
          'Hồ sơ lưu trữ',
          'confirmed'
        );
        onStateChange?.();
        openEvidenceCard('ev_seal_record');
        return;
      }

      case 'of_phone':
        audio?.playUiClick?.();
        handleVanClick({ viaPhone: true });
        return;

      case 'of_van':
        audio?.playUiClick?.();
        handleVanClick({ viaPhone: false });
        return;

      case 'of_hoa':
        audio?.playUiClick?.();
        handleHoaClick();
        return;

      case 'door_office_to_foyer':
        audio?.playUiClick?.();
        navigateToRoom?.('foyer', 'foyer_from_office');
        return;

      case 'door_office_to_dressing': {
        if (!isDoorUnlocked('door_office_to_dressing', state)) {
          audio?.playLockedDoor?.();
          showToast?.('Cửa Phòng hóa trang đang khóa. Cần mở lối Hậu trường trước.');
          return;
        }
        audio?.playUiClick?.();
        navigateToRoom?.('dressing', 'dressing_from_office');
        return;
      }

      default:
        return;
    }
  };

  const dispose = () => {
    for (const id of [...localTimers]) clearLocalTimer(id);
    localTimers.clear();
  };

  return {
    handleInteract,
    dispose,
  };
}

// Tương tác canon cho Phòng hóa trang 3D (tái sử dụng createEvidenceCardNode từ foyer-interactions.js).
import { CHARACTERS } from '../data.js';
import { addEvidence, addNote, getHiddenDoorMissingSteps } from '../state.js';
import { isDoorUnlocked } from './doors.js';
import { createEvidenceCardNode } from './foyer-interactions.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createDressingInteractions({
  getState,
  getSettings,
  onStateChange,
  audio,
  showToast,
  openModal,
  closeModal,
  openBlueprintModal,
  navigateToRoom,
  toggleRoom13Mirror = null,
}) {
  const openEvidenceCard = (evidenceId, opts = {}) => {
    const card = createEvidenceCardNode(evidenceId, {
      ...opts,
      audio,
      onClose: () => closeModal?.({ resumeLock: true }),
    });
    if (!card) return;
    openModal?.(card.ev.name, card.body);
  };

  const openInfoModal = (title, paragraphs, extraActions = []) => {
    const body = el('div', 'foyer-evidence-card');
    body.appendChild(el('p', 'foyer-meta', CHARACTERS.investigator?.name || 'Điều tra viên'));
    for (const text of paragraphs) {
      body.appendChild(el('p', 'foyer-body-text', text));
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
    const closeBtn = el('button', 'btn btn-primary', 'Tiếp tục quan sát');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => {
      audio?.playUiClick?.();
      closeModal?.({ resumeLock: true });
    });
    actions.appendChild(closeBtn);
    body.appendChild(actions);
    openModal?.(title, body);
  };

  const handleMirrorInteract = (state) => {
    const unlocked = isDoorUnlocked('door_dressing_to_room13', state);
    if (!unlocked) {
      audio?.playLockedDoor?.();
      const missing = getHiddenDoorMissingSteps(state);
      const missingLine = `Chưa thể mở lối 00:13. Còn thiếu: ${missing.join('; ')}.`;

      if (state.flags.solved_blueprint_puzzle) {
        state.flags.inspected_mirror_after_plan = true;
        onStateChange?.();
        openInfoModal('Chiếc gương nứt', [
          `Vết nứt nằm sau mặt kính, nhưng chưa thể mở lối 00:13. Còn thiếu: ${missing.join('; ')}.`,
        ]);
        return;
      }

      if (!state.flags.found_old_plan) {
        openInfoModal('Chiếc gương nứt', [
          'Một chiếc gương cũ có vết nứt hình chéo. Sau bức tường có vẻ còn khoảng trống — cần Bản vẽ cũ trong Văn phòng giám đốc.',
          missingLine,
        ]);
        return;
      }

      openInfoModal(
        'Chiếc gương nứt',
        [
          'Một chiếc gương cũ có vết nứt hình chéo. Hãy căn chỉnh Bản vẽ cũ (2009) với Sơ đồ hiện tại để kiểm tra khoảng trống phía sau tường.',
          missingLine,
        ],
        [
          {
            label: 'Mở câu đố căn bản vẽ',
            cls: 'btn-accent',
            onClick: () => {
              closeModal?.({ resumeLock: false });
              openBlueprintModal?.();
            },
          },
        ]
      );
      return;
    }

    if (!state.flags.opened_hidden_door) {
      state.flags.opened_hidden_door = true;
      state.flags.inspected_mirror_after_plan = true;
      audio?.playEcho0013?.({
        label: 'Lối vào Phòng 13',
        source: '[gương nứt • 00:13]',
        text: '“Vết nứt không chạy trên mặt kính. Nó nằm sau kính.” — Tủ gương trượt sang một bên, để lộ Phòng 13.',
      });
      if (!getSettings?.()?.reducedFlash) {
        const ov = document.getElementById('flash-overlay');
        if (ov) {
          ov.classList.remove('flash-run');
          void ov.offsetWidth;
          ov.classList.add('flash-run');
        }
      }
      if (toggleRoom13Mirror) {
        toggleRoom13Mirror({ forceOpen: true, silentAudio: true });
        onStateChange?.();
        showToast?.('Tủ gương trượt sang một bên — lối vào Phòng 13 (00:13) đã mở thông phía trước.');
        return;
      }
      onStateChange?.();
      openInfoModal(
        'Lối vào Phòng 13 (00:13)',
        [
          '“Vết nứt không chạy trên mặt kính. Nó nằm sau kính.” — Tủ gương kéo sang một bên, để lộ hành lang tối dẫn tới Phòng 13.',
        ],
        [
          {
            label: 'Bước vào tiếng vọng 00:13',
            cls: 'btn-accent',
            onClick: () => {
              closeModal?.({ resumeLock: false });
              navigateToRoom?.('room13', 'room13_from_dressing');
            },
          },
        ]
      );
      return;
    }

    if (toggleRoom13Mirror) {
      toggleRoom13Mirror();
      return;
    }
    audio?.playUiClick?.();
    navigateToRoom?.('room13', 'room13_from_dressing');
  };

  const handleInteract = (target) => {
    const id = target?.id;
    const state = getState?.();
    if (!id || !state) return;

    switch (id) {
      case 'dr_photo': {
        audio?.playUiClick?.();
        const added = addEvidence(state, 'ev_cast_photo');
        addNote(
          state,
          'note_cast_photo',
          'Trong ảnh sau buổi diễn, Phúc đứng cạnh gương nứt chéo; Vân còn đứng sát cánh gà.',
          'Nhân chứng',
          'confirmed'
        );
        onStateChange?.();
        if (added) {
          if (state.evidence.includes('ev_rehearsal_schedule') && !state.flags.interviewed_van_again) {
            showToast?.('Đã đủ Ảnh đội diễn & Lịch tập — có thể quay lại Văn phòng đối chiếu lời khai của bà Vân.');
          } else {
            showToast?.('Đã lưu vật chứng: Ảnh đội diễn.');
          }
        }
        openEvidenceCard('ev_cast_photo');
        return;
      }

      case 'dr_schedule': {
        audio?.playUiClick?.();
        const added = addEvidence(state, 'ev_rehearsal_schedule');
        addNote(
          state,
          'note_schedule',
          'Tờ lịch tập đêm 14 rạng sáng 15/11/2013 có chữ ký nháy của Vân bên cạnh mốc 00:10.',
          'Nhân chứng',
          'confirmed'
        );
        onStateChange?.();
        if (added) {
          if (state.evidence.includes('ev_cast_photo') && !state.flags.interviewed_van_again) {
            showToast?.('Đã đủ Lịch tập & Ảnh đội diễn — có thể quay lại Văn phòng đối chiếu lời khai của bà Vân.');
          } else {
            showToast?.('Đã lưu Lịch tập có chữ Vân — có thể gọi bà Vân qua điện thoại ở Văn phòng giám đốc.');
          }
        }
        openEvidenceCard('ev_rehearsal_schedule');
        return;
      }

      case 'dr_wall': {
        audio?.playUiClick?.();
        if (!state.flags.found_old_plan) {
          openInfoModal('Đối chiếu bản vẽ tường', [
            'Bức tường cuối hành lang này có vẻ dày hơn bản vẽ hiện tại. Cần tìm Bản vẽ cũ năm 2009 trong Văn phòng giám đốc.',
          ]);
          return;
        }
        openBlueprintModal?.();
        return;
      }

      case 'dr_mirror':
      case 'door_dressing_to_room13':
        handleMirrorInteract(state);
        return;

      case 'door_dressing_to_bs':
        audio?.playUiClick?.();
        navigateToRoom?.('backstage', 'bs_from_dressing');
        return;

      case 'door_dressing_to_office':
        audio?.playUiClick?.();
        navigateToRoom?.('office', 'office_from_dressing');
        return;

      default:
        return;
    }
  };

  const dispose = () => {};

  return {
    handleInteract,
    dispose,
  };
}

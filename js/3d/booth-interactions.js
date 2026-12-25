// Tương tác canon cho Phòng điều khiển 3D (dùng lại createEvidenceCardNode từ foyer-interactions.js).
import { CHARACTERS } from '../data.js';
import { addEvidence, addNote, canConfrontKhoa } from '../state.js';
import { createEvidenceCardNode } from './foyer-interactions.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createBoothInteractions({
  getState,
  onStateChange,
  audio,
  showToast,
  openModal,
  closeModal,
  openLightPuzzleModal,
  openSoundCompareModal,
  navigateToRoom,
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

  const notifyCanConfrontKhoa = (state, wasReady) => {
    if (!wasReady && canConfrontKhoa(state) && !state.flags.confronted_khoa) {
      showToast?.(
        'Đã thu đủ bằng chứng (Dây loa, Bộ hẹn giờ, Sổ chìa khóa) — có thể quay lại Sảnh đối chất Khoa.'
      );
    }
  };

  const handleInteract = (target) => {
    const id = target?.id;
    const state = getState?.();
    if (!id || !state) return;

    switch (id) {
      case 'bt_console':
        audio?.playUiClick?.();
        openLightPuzzleModal?.();
        return;

      case 'bt_drawer': {
        if (!state.flags.solved_light_sequence) {
          audio?.playLockedDoor?.();
          openInfoModal(
            'Ngăn bàn cue',
            ['Ngăn cue đang khóa. Hãy giải chuỗi 4 tín hiệu ánh sáng trên bàn đèn cue.'],
            [
              {
                label: 'Mở bàn đèn cue',
                cls: 'btn-accent',
                onClick: () => {
                  closeModal?.({ resumeLock: false });
                  openLightPuzzleModal?.();
                },
              },
            ]
          );
          return;
        }
        audio?.playUiClick?.();
        state.flags.inspected_light_log = true;
        addEvidence(state, 'ev_light_log');
        addNote(
          state,
          'note_light_log',
          'Nhật ký đêm 14 rạng sáng 15/11/2013: 00:13 mất nguồn; 00:17 có tín hiệu cue 13 từ bàn số 2 không nguồn; 00:26 điện trở lại.',
          'Kỹ thuật',
          'confirmed'
        );
        onStateChange?.();
        openEvidenceCard('ev_light_log');
        return;
      }

      case 'bt_timer': {
        audio?.playUiClick?.();
        const wasReady = canConfrontKhoa(state);
        addEvidence(state, 'ev_timer');
        addNote(
          state,
          'note_timer',
          'Bộ hẹn giờ điện tử gắn sau bàn điều khiển, trên bề mặt còn dấu tay lau bụi mới.',
          'Thiết bị hiện trường',
          'confirmed'
        );
        onStateChange?.();
        notifyCanConfrontKhoa(state, wasReady);
        openEvidenceCard('ev_timer', {
          extraActions: [
            {
              label: 'Mở bảng so sánh âm thanh',
              cls: 'btn-accent',
              onClick: () => {
                closeModal?.({ resumeLock: false });
                openSoundCompareModal?.();
              },
            },
          ],
        });
        return;
      }

      case 'bt_power': {
        audio?.playUiClick?.();
        addEvidence(state, 'ev_power_check');
        addNote(
          state,
          'note_power',
          'Phiếu kiểm tra xác nhận nguồn khu sân khấu đã ngắt khi đèn lúc 00:13 vẫn bật hai giây.',
          'Kỹ thuật',
          'confirmed'
        );
        onStateChange?.();
        openEvidenceCard('ev_power_check');
        return;
      }

      case 'door_booth_to_bs':
        audio?.playUiClick?.();
        navigateToRoom?.('backstage', 'bs_from_booth');
        return;

      case 'door_booth_to_aud':
        audio?.playUiClick?.();
        navigateToRoom?.('auditorium', 'aud_from_booth');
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

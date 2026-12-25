// Tương tác canon cho Hậu trường 3D (dùng lại createEvidenceCardNode từ foyer-interactions.js).
import { CHARACTERS } from '../data.js';
import { addEvidence, addNote, canConfrontKhoa } from '../state.js';
import { isDoorUnlocked } from './doors.js';
import { createEvidenceCardNode } from './foyer-interactions.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createBackstageInteractions({
  getState,
  onStateChange,
  audio,
  showToast,
  openModal,
  closeModal,
  openSoundCompareModal,
  navigateToRoom,
}) {
  const createNoiseBuffer = (ctx, durationSec) => {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  };

  // 3 tiếng gõ khô đều pan phải (+0.75) khớp playFakeKnock(0.75) trong app.js.
  const playPropboxFakeKnock = () => {
    audio?.unlock?.();
    audio?.emitSubtitle?.(
      '[loa sau rèm]',
      'Ba tiếng gõ khô, đều phát từ chiếc loa giấu trong hộp đạo cụ.',
      'directional',
      2200
    );

    const graph = audio?.getAudioGraph?.();
    const ctx = graph?.ctx;
    const masterGain = graph?.masterGain;
    if (!ctx || !masterGain || ctx.state !== 'running') return;

    const vol = (graph.getSfxGain?.() ?? 0.65) * 0.72;
    if (vol <= 0.001) return;

    let outNode = masterGain;
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(0.75, ctx.currentTime);
      panner.connect(masterGain);
      outNode = panner;
    }

    const noiseBuf = createNoiseBuffer(ctx, 0.04);
    const baseTime = ctx.currentTime + 0.03;

    for (let i = 0; i < 3; i++) {
      const t = baseTime + i * 0.4;
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, t);
      osc.frequency.exponentialRampToValueAtTime(84, t + 0.055);
      og.gain.setValueAtTime(vol * 0.78, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      osc.connect(og).connect(outNode);
      osc.start(t);
      osc.stop(t + 0.075);

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(vol * 0.4, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
      noise.connect(ng).connect(outNode);
      noise.start(t);
    }
  };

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

    const openCompareAction = {
      label: 'Mở bảng so sánh âm thanh',
      cls: 'btn-accent',
      onClick: () => {
        closeModal?.({ resumeLock: false });
        openSoundCompareModal?.();
      },
    };

    switch (id) {
      case 'bs_propbox': {
        const wasReady = canConfrontKhoa(state);
        state.flags.inspected_prop_box = true;
        state.flags.found_speaker_wire = true;
        const addedDust = addEvidence(state, 'ev_prop_dust');
        const addedWire = addEvidence(state, 'ev_speaker_wire');
        addNote(
          state,
          'note_prop_box',
          'Trong hộp đạo cụ có loa nhỏ nối dây ra rèm trái. Trên nóc tủ có một vệt vuông sạch bụi.',
          'Thiết bị hiện trường',
          'confirmed'
        );
        onStateChange?.();
        playPropboxFakeKnock();
        if (addedDust && addedWire) {
          showToast?.('Đã lưu 2 vật chứng: Dấu bụi trên tủ đạo cụ & Dây loa giấu sau rèm.');
        }
        notifyCanConfrontKhoa(state, wasReady);
        openEvidenceCard('ev_prop_dust', {
          extraCaption: {
            source: '[loa sau rèm]',
            text: 'Ba tiếng gõ khô, đều phát từ chiếc loa giấu trong hộp đạo cụ.',
          },
          extraActions: [
            {
              label: 'Xem Dây loa giấu sau rèm',
              cls: 'btn-sm',
              onClick: () =>
                openEvidenceCard('ev_speaker_wire', {
                  extraActions: [openCompareAction],
                }),
            },
            openCompareAction,
          ],
        });
        return;
      }

      case 'bs_keycabinet': {
        audio?.playUiClick?.();
        const wasReady = canConfrontKhoa(state);
        addEvidence(state, 'ev_key_log');
        addNote(
          state,
          'note_key_log',
          'Sổ giao chìa ghi Khoa ký mượn chìa khu sân khấu và phòng điều khiển vào các tối 07/11, 10/11 và 13/11/2026.',
          'Hồ sơ lưu trữ',
          'confirmed'
        );
        onStateChange?.();
        notifyCanConfrontKhoa(state, wasReady);
        openEvidenceCard('ev_key_log');
        return;
      }

      case 'bs_storage': {
        if (!state.flags.confronted_khoa) {
          audio?.playLockedDoor?.();
          const paragraphs = [
            'Kho hậu trường đang khóa. Chỉ Khoa mới có chìa — cần thu đủ dây loa, bộ hẹn giờ và sổ chìa khóa để đối chất anh ta.',
          ];
          if (canConfrontKhoa(state)) {
            paragraphs.push('Bạn đã thu đủ 3 vật chứng — quay lại Sảnh để đối chất Khoa.');
          }
          openInfoModal('Kho hậu trường', paragraphs);
          return;
        }
        audio?.playUiClick?.();
        addEvidence(state, 'ev_khoa_note');
        addNote(
          state,
          'note_khoa_note',
          'Ghi chú của Khoa: làm tiếng gõ giả để có người mở căn phòng về Phúc.',
          'Hồ sơ lưu trữ',
          'confirmed'
        );
        onStateChange?.();
        openEvidenceCard('ev_khoa_note');
        return;
      }

      case 'bs_wall_speaker': {
        audio?.playUiClick?.();
        state.flags.inspected_wall_speaker = true;
        onStateChange?.();
        openInfoModal(
          'Loa tường',
          ['Hệ thống loa tường cũ vẫn còn ngắt nguồn. Tiếng gõ hiện tại không phát từ đây.'],
          [
            {
              label: 'Bảng phân biệt âm thanh',
              cls: 'btn-accent',
              onClick: () => {
                closeModal?.({ resumeLock: false });
                openSoundCompareModal?.();
              },
            },
          ]
        );
        return;
      }

      case 'door_bs_to_aud':
        audio?.playUiClick?.();
        navigateToRoom?.('auditorium', 'aud_from_backstage');
        return;

      case 'door_bs_to_booth': {
        if (!isDoorUnlocked('door_bs_to_booth', state)) {
          audio?.playLockedDoor?.();
          showToast?.('Cửa Phòng điều khiển (door_bs_to_booth) đang khóa. Cần mở lối Hậu trường trước.');
          return;
        }
        audio?.playUiClick?.();
        showToast?.(
          'Cửa Phòng điều khiển (door_bs_to_booth) đã mở khóa — phòng 3D Phòng điều khiển chưa dựng ở chặng này.'
        );
        return;
      }

      case 'door_bs_to_dressing': {
        if (!isDoorUnlocked('door_bs_to_dressing', state)) {
          audio?.playLockedDoor?.();
          showToast?.('Cửa Phòng hóa trang (door_bs_to_dressing) đang khóa. Cần mở lối Hậu trường trước.');
          return;
        }
        audio?.playUiClick?.();
        showToast?.(
          'Cửa Phòng hóa trang (door_bs_to_dressing) đã mở khóa — phòng 3D Phòng hóa trang chưa dựng ở chặng này.'
        );
        return;
      }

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

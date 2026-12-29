// Quản lý các modal giao diện 3D, focus trap và câu đố (tách từ js/main-3d.js).
import { CHARACTERS, DIALOGUES, EVIDENCE, EVIDENCE_BY_ID, HINTS } from '../data.js';
import {
  NOTE_CERTAINTY_LABELS,
  addEvidence,
  addNote,
  canOpenDeductionBoard,
  getActiveHintContext,
  getDeductionBoardMissingSteps,
} from '../state.js';
import { renderEvidenceSvg } from '../art.js';
import {
  renderBlueprintPuzzle,
  renderCassettePuzzle,
  renderDeductionBoard,
  renderLightPuzzle,
  renderSoundComparePuzzle,
  renderTimelinePuzzle,
} from '../puzzles.js';
import { createTrainTicketCardNode } from './room13-interactions.js';
import { createMapModalBody } from './map-svg.js';

export const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const SVG_NS = 'http://www.w3.org/2000/svg';
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export function createSvgIcon(paths, size = 16, extraClass = '') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', size === 16 ? '0 0 16 16' : '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', extraClass ? `ui-icon ${extraClass}` : 'ui-icon');
  for (const spec of paths) {
    const node = document.createElementNS(SVG_NS, spec.tag || 'path');
    for (const [k, v] of Object.entries(spec)) {
      if (k !== 'tag') node.setAttribute(k, String(v));
    }
    svg.appendChild(node);
  }
  return svg;
}

export function createStatusSvg(glyph) {
  if (glyph === '✓') {
    return createSvgIcon([{ d: 'M3.5 8.5l3 3 6-6.5' }], 16, 'ui-icon-status');
  }
  if (glyph === '○') {
    return createSvgIcon([{ tag: 'circle', cx: 8, cy: 8, r: 4.5 }], 16, 'ui-icon-status');
  }
  return createSvgIcon([{ d: 'M4 4l8 8M12 4l-8 8' }], 16, 'ui-icon-status');
}

export function upgradeStatusGlyphsToSvg(root) {
  if (!root) return;
  const targets = root.querySelectorAll('.ev-chip, .note-item, .prereq-item > span');
  for (const node of targets) {
    const first = node.firstChild;
    if (!first || first.nodeType !== 3) continue;
    const match = first.nodeValue?.match(/^\s*([✓○✗✕×])\s*/);
    if (!match) continue;
    first.nodeValue = first.nodeValue.slice(match[0].length);
    node.insertBefore(createStatusSvg(match[1]), first);
  }
}

export function getFocusableElements(container) {
  if (!container) return [];
  return [...container.querySelectorAll(FOCUSABLE_SELECTOR)].filter(
    (el) =>
      el.isConnected &&
      !el.disabled &&
      !el.closest('.hidden') &&
      el.getAttribute('aria-hidden') !== 'true' &&
      el.offsetParent !== null &&
      getComputedStyle(el).visibility !== 'hidden'
  );
}

export function restoreFocusSafe(el) {
  if (
    !el ||
    !el.isConnected ||
    typeof el.focus !== 'function' ||
    el.disabled ||
    el.closest('.hidden') ||
    el.offsetParent === null ||
    getComputedStyle(el).visibility === 'hidden'
  ) {
    return false;
  }
  el.focus({ preventScroll: true });
  return true;
}

export function handleFocusTrapKeyDown(event, container) {
  if (!container) return false;
  const focusables = getFocusableElements(container);
  if (focusables.length === 0) {
    event.preventDefault();
    return true;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  if (!container.contains(active)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus({ preventScroll: true });
  } else if (event.shiftKey && active === first) {
    event.preventDefault();
    last.focus({ preventScroll: true });
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus({ preventScroll: true });
  }
  return true;
}

export function createModals3D(ctx) {
  const {
    dom,
    getState,
    getSettings,
    getActiveRoomId,
    isInGame,
    isRoomTransitioning,
    isTouchMode,
    isEnteringBlockingTitle,
    canUnlockAuditoriumDoor,
    player,
    audio,
    unlockAudio,
    applySettings,
    syncMuteButtonVisual,
    setPaused,
    setSuppressUnlockPause,
    syncPauseState,
    clearInteractionTarget,
    showToast,
    onStateChange,
    saveStateAndSyncHud,
    saveStateAndSyncSummary,
    transitionToRoom,
    showScreen,
    beginNewGamePrologue,
    onInspectDressingMirror,
    onPlayFakeKnock,
    onPlayStageEcho,
    onPlayCassetteClick,
    onPlayRoom13EchoChime,
  } = ctx;

  const {
    gameScreen,
    modalBackdrop,
    modalShell,
    modalHeader,
    modalTitle,
    modalCloseBtn,
    modalBody,
    puzzleModalBackdrop,
    puzzleModalShell,
    puzzleModalTitle,
    puzzleModalBody,
    pauseOverlay,
    dockNotebook,
    dockEvidence,
    dockMap,
    dockDeduction,
    toastEl,
  } = dom;

  let puzzleGlyphObserver = null;
  let isUpgradingGlyphs = false;
  if (puzzleModalBody && typeof MutationObserver !== 'undefined') {
    puzzleGlyphObserver = new MutationObserver(() => {
      if (isUpgradingGlyphs) return;
      isUpgradingGlyphs = true;
      try {
        upgradeStatusGlyphsToSvg(puzzleModalBody);
      } finally {
        isUpgradingGlyphs = false;
      }
    });
    puzzleGlyphObserver.observe(puzzleModalBody, { childList: true, subtree: true });
  }

  let modalOpen = false;
  let dialogueModalOpen = false;
  let puzzleModalOpen = false;
  let activeDockModal = null;
  let wasLockedBeforeModal = false;
  let modalReturnFocusEl = null;

  const isAnyModalOpen = () => modalOpen || puzzleModalOpen;
  const isModalOpen = () => modalOpen;
  const isDialogueModalOpen = () => dialogueModalOpen;
  const isPuzzleModalOpen = () => puzzleModalOpen;
  const getActiveDockModal = () => activeDockModal;

  const resetModalLockState = () => {
    wasLockedBeforeModal = false;
  };

  const captureReturnFocus = (existingEl) => {
    if (existingEl && existingEl.isConnected) return existingEl;
    const active = document.activeElement;
    if (
      active &&
      active !== document.body &&
      active !== document.documentElement &&
      !modalBackdrop?.contains(active) &&
      !puzzleModalBackdrop?.contains(active) &&
      !pauseOverlay?.contains(active)
    ) {
      return active;
    }
    return null;
  };

  const focusFirstInContainer = (container, preferredEl = null) => {
    if (preferredEl && restoreFocusSafe(preferredEl)) return;
    const focusables = getFocusableElements(container);
    focusables[0]?.focus({ preventScroll: true });
  };

  const syncDockActiveState = () => {
    dockNotebook?.classList.toggle('is-active', modalOpen && activeDockModal === 'notebook');
    dockEvidence?.classList.toggle('is-active', modalOpen && activeDockModal === 'evidence');
    dockMap?.classList.toggle('is-active', modalOpen && activeDockModal === 'map');
    dockDeduction?.classList.toggle('is-active', puzzleModalOpen && activeDockModal === 'deduction');
  };

  const syncToastPlacement = () => {
    toastEl?.classList.toggle(
      'toast-corner-modal',
      (modalOpen && !dialogueModalOpen) || puzzleModalOpen
    );
  };

  const exitPointerLockForModal = () => {
    if (player.isLocked()) {
      wasLockedBeforeModal = true;
      setSuppressUnlockPause(true);
      player.exitLock();
    }
  };

  const clearDialogueHeaderMeta = () => {
    modalHeader
      ?.querySelectorAll('.dialogue-speaker-inline, .dialogue-step-inline')
      .forEach((node) => node.remove());
  };

  const clearModalVariantClasses = () => {
    modalShell?.classList.remove('u1-modal-map', 'u1-modal-ticket');
  };

  const openModal = (title, contentNode, { dockTab = null, modalClass = null } = {}) => {
    if (isRoomTransitioning()) return;
    if (!modalOpen && !puzzleModalOpen) {
      modalReturnFocusEl = captureReturnFocus(modalReturnFocusEl);
    }
    const isDialogue = Boolean(contentNode?.classList?.contains('foyer-dialogue'));
    modalOpen = true;
    dialogueModalOpen = isDialogue;
    activeDockModal = dockTab;
    if (puzzleModalOpen) closePuzzleModal({ resumeLock: false, restoreFocus: false });
    clearDialogueHeaderMeta();
    clearModalVariantClasses();
    if (modalClass) modalShell?.classList.add(modalClass);
    if (modalTitle) modalTitle.textContent = title;
    if (isDialogue && modalHeader && modalCloseBtn) {
      const head = contentNode.querySelector('.foyer-dialogue-head');
      const speakerText = head?.querySelector('.foyer-speaker')?.textContent?.trim() || '';
      const stepText = head?.querySelector('.foyer-step')?.textContent?.trim() || '';
      const titleLead = String(title || '').split(/[—–-]/)[0].trim().toLowerCase();
      if (speakerText && speakerText.toLowerCase() !== titleLead) {
        const speakerBadge = document.createElement('span');
        speakerBadge.className = 'dialogue-speaker-inline';
        speakerBadge.textContent = speakerText;
        modalHeader.insertBefore(speakerBadge, modalCloseBtn);
      }
      if (stepText) {
        const stepBadge = document.createElement('span');
        stepBadge.className = 'dialogue-step-inline';
        stepBadge.textContent = stepText;
        modalHeader.insertBefore(stepBadge, modalCloseBtn);
      }
      head?.remove();
    }
    if (modalBody) {
      modalBody.textContent = '';
      if (contentNode) modalBody.appendChild(contentNode);
    }
    modalBackdrop?.classList.toggle('modal-dialogue', isDialogue);
    gameScreen?.classList.toggle('is-dialogue-open', isDialogue);
    modalBackdrop?.classList.remove('hidden');
    clearInteractionTarget();
    exitPointerLockForModal();
    syncDockActiveState();
    syncToastPlacement();
    syncPauseState();
    if (isDialogue) {
      focusFirstInContainer(modalShell, modalBody?.querySelector('.foyer-modal-actions .btn-primary'));
    } else {
      focusFirstInContainer(modalShell, modalBody?.querySelector(FOCUSABLE_SELECTOR) || modalCloseBtn);
    }
  };

  const beginPuzzleModal = (dockTab = null) => {
    if (!modalOpen && !puzzleModalOpen) {
      modalReturnFocusEl = captureReturnFocus(modalReturnFocusEl);
    }
    puzzleModalOpen = true;
    activeDockModal = dockTab;
    if (modalOpen) closeModal({ resumeLock: false, restoreFocus: false });
  };

  const openPuzzleBackdrop = () => {
    puzzleModalBackdrop?.classList.remove('hidden');
    upgradeStatusGlyphsToSvg(puzzleModalBody);
    clearInteractionTarget();
    exitPointerLockForModal();
    syncDockActiveState();
    syncToastPlacement();
    syncPauseState();
    focusFirstInContainer(puzzleModalShell);
  };

  const closeModal = ({ resumeLock = false, restoreFocus = true } = {}) => {
    if (!modalOpen) return;
    modalOpen = false;
    dialogueModalOpen = false;
    if (!puzzleModalOpen && activeDockModal !== 'deduction') activeDockModal = null;
    clearDialogueHeaderMeta();
    clearModalVariantClasses();
    modalBackdrop?.classList.remove('modal-dialogue');
    gameScreen?.classList.remove('is-dialogue-open');
    modalBackdrop?.classList.add('hidden');
    if (isInGame() && resumeLock && !puzzleModalOpen) {
      const shouldRelock =
        wasLockedBeforeModal && !isTouchMode() && !player.isPointerLockUnavailable();
      wasLockedBeforeModal = false;
      setPaused(false);
      if (shouldRelock) player.requestLock();
    } else if (!puzzleModalOpen && !modalOpen) {
      wasLockedBeforeModal = false;
    }
    syncDockActiveState();
    syncToastPlacement();
    syncPauseState();
    if (!modalOpen && !puzzleModalOpen) {
      const target = modalReturnFocusEl;
      modalReturnFocusEl = null;
      if (restoreFocus && !player.isLocked()) restoreFocusSafe(target);
    }
  };

  const closePuzzleModal = ({ resumeLock = false, restoreFocus = true } = {}) => {
    if (!puzzleModalOpen) return;
    puzzleModalOpen = false;
    if (!modalOpen && activeDockModal === 'deduction') activeDockModal = null;
    puzzleModalShell?.classList.remove('is-ending');
    puzzleModalBackdrop?.classList.add('hidden');
    if (isInGame() && resumeLock && !modalOpen) {
      const shouldRelock =
        wasLockedBeforeModal && !isTouchMode() && !player.isPointerLockUnavailable();
      wasLockedBeforeModal = false;
      setPaused(false);
      if (shouldRelock) player.requestLock();
    } else if (!modalOpen && !puzzleModalOpen) {
      wasLockedBeforeModal = false;
    }
    syncDockActiveState();
    syncToastPlacement();
    syncPauseState();
    if (!modalOpen && !puzzleModalOpen) {
      const target = modalReturnFocusEl;
      modalReturnFocusEl = null;
      if (restoreFocus && !player.isLocked()) restoreFocusSafe(target);
    }
  };

  function openBlueprintModal() {
    if (isRoomTransitioning()) return;
    const state = getState();
    beginPuzzleModal(null);
    if (puzzleModalTitle) {
      puzzleModalTitle.textContent = 'Câu đố 1 — Căn chỉnh hai bản vẽ';
    }
    if (puzzleModalBody) {
      puzzleModalBody.textContent = '';
      renderBlueprintPuzzle(puzzleModalBody, {
        state,
        onSolve: () => {
          const cur = getState();
          cur.flags.solved_blueprint_puzzle = true;
          addNote(
            cur,
            'note_blueprint_solved',
            'Chênh lệch 16 m − 12,8 m = 3,2 m xác nhận Phòng 13 nằm sau chiếc gương nứt ở Phòng hóa trang.',
            'Hồ sơ',
            'confirmed'
          );
          onStateChange();
          showToast(
            'Đã khớp hai bản vẽ — lộ khoảng chênh 3,2 m sau gương nứt Phòng hóa trang.'
          );
        },
        onInspectMirror: () => {
          if (getActiveRoomId() === 'dressing') {
            closePuzzleModal({ resumeLock: false });
            onInspectDressingMirror?.();
            return;
          }
          closePuzzleModal({ resumeLock: true });
          showToast(
            'Đã đánh dấu điểm gương nứt — hãy sang Phòng hóa trang kiểm tra chiếc gương cuối hành lang.'
          );
        },
        onSave: () => saveStateAndSyncHud(),
      });
    }
    openPuzzleBackdrop();
  }

  function openLightPuzzleModal() {
    if (isRoomTransitioning()) return;
    const state = getState();
    beginPuzzleModal(null);
    if (puzzleModalTitle) {
      puzzleModalTitle.textContent = 'Câu đố 2 — Chuỗi tín hiệu ánh sáng';
    }
    if (puzzleModalBody) {
      puzzleModalBody.textContent = '';
      renderLightPuzzle(puzzleModalBody, {
        state,
        onSolve: () => {
          const cur = getState();
          cur.flags.solved_light_sequence = true;
          cur.flags.inspected_light_log = true;
          addEvidence(cur, 'ev_light_log');
          addNote(
            cur,
            'note_light_log',
            'Nhật ký đêm 14 rạng sáng 15/11/2013: 00:13 mất nguồn; 00:17 có tín hiệu cue 13 từ bàn số 2 không nguồn; 00:26 điện trở lại.',
            'Kỹ thuật',
            'confirmed'
          );
          audio.playUiClick();
          onStateChange();
          showToast('Ngăn bàn cue bật mở! Đã lưu vật chứng: Nhật ký ánh sáng.');
        },
        onWrong: () => {
          audio.playUiClick();
          if (!getSettings().reducedFlash) {
            const ov = document.getElementById('flash-overlay');
            if (ov) {
              ov.classList.remove('flash-run');
              void ov.offsetWidth;
              ov.classList.add('flash-run');
            }
          }
          saveStateAndSyncHud();
        },
        onSave: () => saveStateAndSyncHud(),
      });
    }
    openPuzzleBackdrop();
  }

  function openSoundCompareModal() {
    if (isRoomTransitioning()) return;
    const state = getState();
    beginPuzzleModal(null);
    if (puzzleModalTitle) {
      puzzleModalTitle.textContent = 'Câu đố 3 — Phân biệt tiếng gõ giả & tiếng vọng thật';
    }
    if (puzzleModalBody) {
      puzzleModalBody.textContent = '';
      renderSoundComparePuzzle(puzzleModalBody, {
        state,
        onPlayFake: () => onPlayFakeKnock?.(),
        onPlayEcho: () => onPlayStageEcho?.(),
        onSave: () => saveStateAndSyncHud(),
      });
    }
    openPuzzleBackdrop();
  }

  function openCassetteModal() {
    if (isRoomTransitioning()) return;
    const state = getState();
    puzzleModalShell?.classList.remove('is-ending');
    beginPuzzleModal(null);
    if (puzzleModalTitle) {
      puzzleModalTitle.textContent = 'Băng cassette của Phúc';
    }
    if (puzzleModalBody) {
      puzzleModalBody.textContent = '';
      const nextActions = document.createElement('div');
      nextActions.className = 'foyer-modal-actions';
      const refreshNextActions = () => {
        const cur = getState();
        nextActions.textContent = '';
        if (!cur.flags.solved_tape) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-accent';
        if (!cur.flags.solved_timeline) {
          btn.textContent = 'Mở Câu đố 4 — Dòng thời gian';
          btn.addEventListener('click', () => {
            audio.playUiClick();
            openTimelineModal();
          });
        } else if (canOpenDeductionBoard(cur)) {
          btn.textContent = 'Mở Câu đố 5 — Bảng suy luận';
          btn.addEventListener('click', () => {
            audio.playUiClick();
            openDeductionModal();
          });
        } else {
          return;
        }
        nextActions.appendChild(btn);
      };

      renderCassettePuzzle(puzzleModalBody, {
        state,
        onPlayClick: () => onPlayCassetteClick?.(),
        onSolve: () => {
          const cur = getState();
          cur.flags.solved_tape = true;
          if (getActiveRoomId() === 'room13') {
            onPlayRoom13EchoChime?.();
          } else {
            audio.playEcho0013();
          }
          audio.emitSubtitle?.(
            '[băng cassette]',
            '“Vân, mọi người ra hết chưa? Có tiếng ở trong phòng cũ. Bạch Liễu. Chuyến cuối. Có một ghế không có tên.”',
            'echo',
            3800
          );
          addNote(
            cur,
            'note_tape_solved',
            'Băng của Phúc đã ghép hoàn chỉnh: nhắc Bạch Liễu, chuyến cuối, và “một ghế không có tên”.',
            'Phòng 13',
            'confirmed'
          );
          onStateChange();
          refreshNextActions();
          showToast(
            canOpenDeductionBoard(cur) && !cur.flags.submitted_final_deduction
              ? 'Đã hoàn tất điều tra! Bảng suy luận cuối tập đã mở.'
              : 'Đã giải mã băng ghi âm của Phúc.'
          );
        },
        onSave: () => saveStateAndSyncHud(),
      });
      refreshNextActions();
      puzzleModalBody.appendChild(nextActions);
    }
    openPuzzleBackdrop();
  }

  const canOpenTimelinePuzzle = () => {
    const state = getState();
    return Boolean(
      state.flags.solved_tape || state.flags.found_train_ticket || state.flags.solved_timeline
    );
  };

  function openTimelineModal() {
    if (isRoomTransitioning()) return;
    if (!canOpenTimelinePuzzle()) {
      showToast('Chưa đủ đầu mối để dựng dòng thời gian. Hãy tiếp tục điều tra thêm.');
      return;
    }
    const state = getState();
    puzzleModalShell?.classList.remove('is-ending');
    beginPuzzleModal(null);
    if (puzzleModalTitle) {
      puzzleModalTitle.textContent = 'Câu đố 4 — Dựng dòng thời gian đêm 14 rạng sáng 15/11/2013';
    }
    if (puzzleModalBody) {
      puzzleModalBody.textContent = '';
      const nextActions = document.createElement('div');
      nextActions.className = 'foyer-modal-actions';
      const refreshNextActions = () => {
        const cur = getState();
        nextActions.textContent = '';
        if (!canOpenDeductionBoard(cur)) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-accent';
        btn.textContent = 'Mở Câu đố 5 — Bảng suy luận';
        btn.addEventListener('click', () => {
          audio.playUiClick();
          openDeductionModal();
        });
        nextActions.appendChild(btn);
      };

      renderTimelinePuzzle(puzzleModalBody, {
        state,
        onSolve: () => {
          const cur = getState();
          cur.flags.solved_timeline = true;
          addNote(
            cur,
            'note_timeline_done',
            'Dòng thời gian đã khớp: 23:58 → 00:13 → 00:17 → 00:20 → 00:26 → Chưa rõ.',
            'Thời gian',
            'confirmed'
          );
          onStateChange();
          refreshNextActions();
          if (canOpenDeductionBoard(cur) && !cur.flags.submitted_final_deduction) {
            showToast('Đã hoàn tất điều tra! Bảng suy luận cuối tập đã mở.');
          } else {
            const missing = getDeductionBoardMissingSteps(cur);
            showToast(
              missing.length
                ? `Đã khớp Dòng thời gian! Hoàn tất thêm để mở Bảng suy luận: ${missing.join('; ')}.`
                : 'Dòng thời gian đã khớp.'
            );
          }
        },
        onSave: () => saveStateAndSyncHud(),
      });
      refreshNextActions();
      puzzleModalBody.appendChild(nextActions);
    }
    openPuzzleBackdrop();
  }

  function openDeductionModal() {
    if (isRoomTransitioning()) return;
    const state = getState();
    if (!canOpenDeductionBoard(state)) {
      const missing = getDeductionBoardMissingSteps(state);
      showToast(
        `Bảng suy luận chỉ mở sau khi hoàn tất điều tra. Còn thiếu: ${missing.join('; ')}.`
      );
      return;
    }
    puzzleModalShell?.classList.remove('is-ending');
    beginPuzzleModal('deduction');
    if (puzzleModalTitle) {
      puzzleModalTitle.textContent = 'Câu đố 5 — Bảng suy luận & Kết luận cuối';
    }
    if (puzzleModalBody) {
      puzzleModalBody.textContent = '';
      renderDeductionBoard(puzzleModalBody, {
        state,
        onGroupsSolved: () => {
          getState().flags.solved_deduction_groups = true;
          onStateChange();
          showToast('Bốn nhóm vật chứng đã khớp logic.');
        },
        onFinalSolved: () => {
          const cur = getState();
          cur.flags.submitted_final_deduction = true;
          cur.screen = 'ending';
          onStateChange();
          openEndingModal({ fromDock: true });
        },
        onOpenTimeline: openTimelineModal,
        onGoOffice: () => {
          closePuzzleModal({ resumeLock: false });
          if (getActiveRoomId() !== 'office') {
            transitionToRoom('office', 'office_from_foyer');
          } else {
            setPaused(false);
            wasLockedBeforeModal = false;
            if (!isTouchMode() && !player.isPointerLockUnavailable()) {
              player.requestLock();
            }
            syncPauseState();
          }
        },
        onSave: () => saveStateAndSyncHud(),
      });
      if (state.flags.submitted_final_deduction) {
        const actions = document.createElement('div');
        actions.className = 'foyer-modal-actions';
        const endBtn = document.createElement('button');
        endBtn.type = 'button';
        endBtn.className = 'btn btn-accent';
        endBtn.textContent = 'Xem màn kết Tập 1';
        endBtn.addEventListener('click', () => {
          audio.playUiClick();
          openEndingModal({ fromDock: true });
        });
        actions.appendChild(endBtn);
        puzzleModalBody.appendChild(actions);
      }
    }
    openPuzzleBackdrop();
  }

  function openEndingModal({ fromDock = false } = {}) {
    if (isRoomTransitioning()) return;
    beginPuzzleModal(fromDock ? 'deduction' : null);
    puzzleModalShell?.classList.add('is-ending');
    if (puzzleModalTitle) {
      puzzleModalTitle.textContent = 'Nhà Hát Màn Đen — Hồ sơ đã khép một nửa';
    }
    if (puzzleModalBody) {
      puzzleModalBody.textContent = '';

      const kicker = document.createElement('p');
      kicker.className = 'series-kicker ending-kicker-3d';
      kicker.textContent = 'KẾT THÚC TẬP 1 • HỒ SƠ MỞ';
      puzzleModalBody.appendChild(kicker);

      const dlgWrap = document.createElement('div');
      dlgWrap.className = 'ending-dialogue';
      for (const line of DIALOGUES.ending_dialogue) {
        const item = document.createElement('div');
        item.className = 'note-item';
        const strong = document.createElement('strong');
        strong.textContent = `${CHARACTERS[line.speaker]?.name || line.speaker}: `;
        item.append(strong, document.createTextNode(line.text));
        dlgWrap.appendChild(item);
      }
      puzzleModalBody.appendChild(dlgWrap);

      const ticketBox = document.createElement('div');
      ticketBox.className = 'ending-ticket-box';
      const artWrap = document.createElement('div');
      artWrap.innerHTML = renderEvidenceSvg('ev_train_ticket');
      const copyWrap = document.createElement('div');
      copyWrap.className = 'ending-ticket-copy';
      const h3 = document.createElement('h3');
      h3.textContent = 'Vé tàu: Vọng Lâm → Ga Bạch Liễu';
      const desc = document.createElement('p');
      desc.textContent = 'Ngày 14/11/2013 • Chuyến cuối • Ghế 13 • Tên hành khách bị cào mất.';
      const hook = document.createElement('p');
      hook.className = 'ending-hook';
      hook.textContent = '“Bạch Liễu… chuyến cuối… có một ghế không có tên.”';
      const note = document.createElement('p');
      note.className = 'ending-tally-note';
      note.append(
        document.createTextNode('Góc vé có dấu '),
        Object.assign(document.createElement('strong'), { textContent: '13 nét gạch' }),
        document.createTextNode(
          ' khắc thủ công — chưa giải thích được, không tự coi là dấu hiệu siêu nhiên. Chưa có bằng chứng xác nhận Phúc đã lên tàu. Hồ sơ tiếp theo mở tại '
        ),
        Object.assign(document.createElement('strong'), { textContent: 'Ga Bạch Liễu' }),
        document.createTextNode('.')
      );
      copyWrap.append(h3, desc, hook, note);
      ticketBox.append(artWrap, copyWrap);
      puzzleModalBody.appendChild(ticketBox);

      const summary = document.createElement('div');
      summary.className = 'ending-summary';
      const summaryRows = [
        [
          'Khoa:',
          'Có lý do thật để tìm dấu vết Phúc trước đợt cải tạo, nhưng đã thao túng điều tra viên bằng tiếng gõ và dãy đèn giả — vẫn chịu trách nhiệm trong hồ sơ, không mặc định đáng tin.',
        ],
        [
          'Hòa:',
          'Nỗi sợ năm 2013 giải thích vì sao bà bịt phòng 13 và sửa sơ đồ, nhưng không xóa trách nhiệm nói dối suốt 13 năm.',
        ],
        [
          'Vân:',
          'Sửa lời khai sau khi đối chiếu lịch tập và ảnh đội diễn: nghe Phúc gọi (00:17), thấy vào phòng (00:20); không biết tên phòng hay chuyện xảy ra sau 00:26.',
        ],
        [
          'Hiện tượng 00:13:',
          'Không do Khoa hay nguồn điện nhà hát tạo ra. Số phận Phúc tiếp tục để mở.',
        ],
      ];
      for (const [label, text] of summaryRows) {
        const card = document.createElement('div');
        const strong = document.createElement('strong');
        strong.textContent = `${label} `;
        card.append(strong, document.createTextNode(text));
        summary.appendChild(card);
      }
      puzzleModalBody.appendChild(summary);

      const actions = document.createElement('div');
      actions.className = 'ending-actions';
      const makeBtn = (label, cls, onClick) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `btn ${cls}`;
        b.textContent = label;
        b.addEventListener('click', () => {
          audio.playUiClick();
          onClick();
        });
        return b;
      };
      actions.append(
        makeBtn('Xem lại Bảng suy luận', 'btn-ghost', () => openDeductionModal()),
        makeBtn('Quay lại nhà hát', 'btn-primary', () => {
          getState().screen = 'game';
          saveStateAndSyncSummary();
          closePuzzleModal({ resumeLock: true });
        }),
        makeBtn('Chơi lại từ đầu', 'btn-accent', () => {
          closePuzzleModal({ resumeLock: false });
          showScreen('title');
          beginNewGamePrologue();
        }),
        makeBtn('Về màn hình chính', 'btn-ghost', () => {
          closePuzzleModal({ resumeLock: false });
          showScreen('title');
        })
      );
      puzzleModalBody.appendChild(actions);
    }
    openPuzzleBackdrop();
  }

  const openTitleSettingsModal = () => {
    if (isEnteringBlockingTitle()) return;
    const settings = getSettings();
    const form = document.createElement('div');
    form.className = 'settings-modal-form';

    const makeCheck = (labelText, checked, onChange) => {
      const label = document.createElement('label');
      label.className = 'pause-toggle';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = checked;
      input.addEventListener('change', () => onChange(input.checked));
      const span = document.createElement('span');
      span.textContent = labelText;
      label.append(input, span);
      return label;
    };

    const makeRange = (labelText, min, max, step, value, format, onChange, ariaLabel = '') => {
      const label = document.createElement('label');
      label.className = 'pause-range';
      const head = document.createElement('span');
      head.className = 'pause-range-head';
      const title = document.createElement('span');
      title.textContent = labelText;
      const out = document.createElement('output');
      out.textContent = format(value);
      head.append(title, out);
      const input = document.createElement('input');
      input.type = 'range';
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      input.value = String(value);
      if (ariaLabel) input.setAttribute('aria-label', ariaLabel);
      input.addEventListener('input', () => {
        const num = Number(input.value);
        out.textContent = format(num);
        onChange(num);
      });
      label.append(head, input);
      return label;
    };

    const audioFieldset = document.createElement('fieldset');
    audioFieldset.className = 'pause-settings pause-audio-settings';
    const audioLegend = document.createElement('legend');
    audioLegend.textContent = 'Âm thanh';
    const audioHead = document.createElement('div');
    audioHead.className = 'pause-audio-head';
    const modalMuteStatus = document.createElement('span');
    modalMuteStatus.className = 'pause-audio-status';
    const modalMuteBtn = document.createElement('button');
    modalMuteBtn.type = 'button';
    modalMuteBtn.className = 'btn btn-sm pause-mute-btn';
    const volOnIcon = createSvgIcon(
      [
        { d: 'M11 5L6 9H2v6h4l5 4V5z' },
        { d: 'M15.54 8.46a5 5 0 0 1 0 7.07' },
        { d: 'M19.07 4.93a10 10 0 0 1 0 14.14' },
      ],
      16,
      'icon-volume-on'
    );
    volOnIcon.setAttribute('viewBox', '0 0 24 24');
    const volOffIcon = createSvgIcon(
      [{ d: 'M11 5L6 9H2v6h4l5 4V5z' }, { d: 'M23 9l-6 6M17 9l6 6' }],
      16,
      'icon-volume-off'
    );
    volOffIcon.setAttribute('viewBox', '0 0 24 24');
    const modalMuteLabel = document.createElement('span');
    modalMuteBtn.append(volOnIcon, volOffIcon, modalMuteLabel);
    audioHead.append(modalMuteStatus, modalMuteBtn);

    const modalSliders = document.createElement('div');
    modalSliders.className = 'pause-audio-sliders';
    modalSliders.append(
      makeRange(
        'Nhạc nền',
        0,
        100,
        1,
        Math.round(settings.musicVolume * 100),
        (v) => `${Math.round(v)}%`,
        (v) => applySettings({ musicVolume: clamp(v / 100, 0, 1) }),
        'Âm lượng nhạc nền'
      ),
      makeRange(
        'Hiệu ứng',
        0,
        100,
        1,
        Math.round(settings.sfxVolume * 100),
        (v) => `${Math.round(v)}%`,
        (v) => applySettings({ sfxVolume: clamp(v / 100, 0, 1) }),
        'Âm lượng hiệu ứng'
      ),
      makeRange(
        'Thoại/Băng',
        0,
        100,
        1,
        Math.round(settings.voiceVolume * 100),
        (v) => `${Math.round(v)}%`,
        (v) => applySettings({ voiceVolume: clamp(v / 100, 0, 1) }),
        'Âm lượng thoại và băng'
      )
    );

    syncMuteButtonVisual(modalMuteBtn, modalMuteLabel, modalMuteStatus, modalSliders);
    modalMuteBtn.addEventListener('click', () => {
      unlockAudio();
      const nextMuted = !getSettings().muted;
      applySettings({ muted: nextMuted });
      syncMuteButtonVisual(modalMuteBtn, modalMuteLabel, modalMuteStatus, modalSliders);
      if (!nextMuted) audio.playUiClick();
    });
    audioFieldset.append(audioLegend, audioHead, modalSliders);

    const accessFieldset = document.createElement('fieldset');
    accessFieldset.className = 'pause-settings';
    const accessLegend = document.createElement('legend');
    accessLegend.textContent = 'Tiếp cận & điều khiển';
    accessFieldset.append(
      accessLegend,
      makeCheck('Phụ đề & chỉ báo sóng âm', settings.subtitlesEnabled, (v) =>
        applySettings({ subtitlesEnabled: v })
      ),
      makeCheck('Giảm chớp sáng', settings.reducedFlash, (v) =>
        applySettings({ reducedFlash: v })
      ),
      makeCheck('Giảm rung máy ảnh', settings.reducedShake, (v) =>
        applySettings({ reducedShake: v })
      ),
      makeCheck('Lắc đầu nhẹ khi bước', settings.headBobEnabled, (v) =>
        applySettings({ headBobEnabled: v })
      ),
      makeRange(
        'Độ nhạy chuột',
        0.0008,
        0.005,
        0.0002,
        settings.mouseSensitivity,
        (v) => v.toFixed(4),
        (v) => applySettings({ mouseSensitivity: v })
      ),
      makeRange(
        'Góc nhìn (FOV dọc)',
        45,
        75,
        1,
        Math.round(settings.fov),
        (v) => `${Math.round(v)}°`,
        (v) => applySettings({ fov: v })
      )
    );

    form.append(audioFieldset, accessFieldset);
    openModal('Tùy chọn tiếp cận & điều khiển', form);
  };

  const openHintModal = () => {
    if (isRoomTransitioning()) return;
    const state = getState();
    const key = getActiveHintContext(state);
    const hint = HINTS[key] || HINTS.chapter1;
    const total = hint.levels.length;
    if (!state.openedHints || typeof state.openedHints !== 'object') {
      state.openedHints = {};
    }
    if (Number(state.openedHints[key] || 0) === 0) {
      state.openedHints[key] = 1;
      saveStateAndSyncSummary();
    }

    const body = document.createElement('div');
    body.className = 'foyer-list-modal';
    const meta = document.createElement('p');
    meta.className = 'foyer-meta';
    meta.textContent = hint.title;
    body.appendChild(meta);

    const list = document.createElement('ul');
    list.className = 'foyer-list';
    body.appendChild(list);

    const actions = document.createElement('div');
    actions.className = 'foyer-modal-actions';
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn btn-accent';
    actions.appendChild(nextBtn);
    body.appendChild(actions);

    const renderLevels = () => {
      const cur = getState();
      const count = Math.min(total, Number(cur.openedHints?.[key] || 0));
      list.textContent = '';
      for (let i = 0; i < count; i++) {
        const li = document.createElement('li');
        li.className = 'foyer-list-item';
        const strong = document.createElement('strong');
        strong.textContent = `Gợi ý ${i + 1}`;
        const p = document.createElement('p');
        p.textContent = hint.levels[i];
        li.append(strong, p);
        list.appendChild(li);
      }
      nextBtn.disabled = count >= total;
      nextBtn.textContent =
        count >= total ? `Đã mở đủ ${total} mức gợi ý` : `Mở gợi ý mức ${count + 1}/${total}`;
    };

    nextBtn.addEventListener('click', () => {
      audio.playUiClick();
      const cur = getState();
      if (!cur.openedHints || typeof cur.openedHints !== 'object') cur.openedHints = {};
      cur.openedHints[key] = Math.min(total, Number(cur.openedHints[key] || 0) + 1);
      saveStateAndSyncSummary();
      renderLevels();
    });

    renderLevels();
    openModal('Gợi ý', body);
  };

  function openMapModal() {
    if (isRoomTransitioning()) return;
    setPaused(false);
    const state = getState();
    const currentRoomId = getActiveRoomId() || state.scene || 'foyer';
    const body = createMapModalBody(state, currentRoomId, {
      canUnlockAuditoriumDoor,
      onClose: () => {
        audio.playUiClick();
        closeModal({ resumeLock: true });
      },
    });
    openModal('Bản đồ Nhà Hát Màn Đen', body, { dockTab: 'map', modalClass: 'u1-modal-map' });
  }

  function openTrainTicketModal({ fromEvidence = false } = {}) {
    if (isRoomTransitioning()) return;
    const card = createTrainTicketCardNode({
      audio,
      closeLabel: 'Tiếp tục quan sát',
      onClose: () => closeModal({ resumeLock: true }),
      backAction: fromEvidence
        ? {
            label: '← Quay lại Vật chứng',
            cls: 'btn-ghost',
            onClick: () => openEvidenceModal(),
          }
        : null,
    });
    if (!card) return;
    openModal(card.ev.name, card.body, {
      dockTab: fromEvidence ? 'evidence' : null,
      modalClass: 'u1-modal-ticket',
    });
  }

  function openEvidenceModal() {
    if (isRoomTransitioning()) return;
    setPaused(false);
    const state = getState();
    const body = document.createElement('div');
    body.className = 'foyer-list-modal';
    const meta = document.createElement('p');
    meta.className = 'foyer-meta';
    meta.textContent = `Đã thu thập ${state.evidence.length}/${EVIDENCE.length} vật chứng`;
    body.appendChild(meta);

    if (state.evidence.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'foyer-body-text';
      empty.textContent = 'Chưa thu thập vật chứng nào ở Sảnh.';
      body.appendChild(empty);
    } else {
      const list = document.createElement('ul');
      list.className = 'foyer-list';
      for (const id of state.evidence) {
        const ev = EVIDENCE_BY_ID[id];
        if (!ev) continue;
        const li = document.createElement('li');
        li.className =
          id === 'ev_train_ticket' ? 'foyer-list-item u1-ev-ticket-row' : 'foyer-list-item';
        if (id === 'ev_train_ticket') {
          li.dataset.evidenceId = 'ev_train_ticket';
          li.tabIndex = 0;
          li.setAttribute('role', 'button');
          li.setAttribute('aria-label', 'Mở thẻ vé tàu cổ phóng to');
          const headRow = document.createElement('div');
          headRow.className = 'u1-ev-ticket-head';
          const strong = document.createElement('strong');
          strong.textContent = ev.name;
          const openBtn = document.createElement('button');
          openBtn.type = 'button';
          openBtn.className = 'btn btn-sm btn-accent u1-ev-ticket-btn';
          openBtn.textContent = 'Xem cuống vé phóng to';
          openBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            audio.playUiClick();
            openTrainTicketModal({ fromEvidence: true });
          });
          headRow.append(strong, openBtn);
          const p = document.createElement('p');
          p.textContent = ev.text;
          li.append(headRow, p);
          li.addEventListener('click', () => {
            audio.playUiClick();
            openTrainTicketModal({ fromEvidence: true });
          });
          li.addEventListener('keydown', (e) => {
            if (e.code === 'Enter' || e.code === 'Space') {
              e.preventDefault();
              audio.playUiClick();
              openTrainTicketModal({ fromEvidence: true });
            }
          });
        } else {
          const strong = document.createElement('strong');
          strong.textContent = ev.name;
          const p = document.createElement('p');
          p.textContent = ev.text;
          li.append(strong, p);
        }
        list.appendChild(li);
      }
      body.appendChild(list);
    }

    if (
      state.flags.found_old_plan ||
      state.flags.found_phuc_tape ||
      state.evidence.includes('ev_phuc_tape')
    ) {
      const actions = document.createElement('div');
      actions.className = 'foyer-modal-actions';
      if (state.flags.found_old_plan) {
        const bpBtn = document.createElement('button');
        bpBtn.className = 'btn btn-accent';
        bpBtn.type = 'button';
        bpBtn.textContent = 'Mở Câu đố 1 — Căn chỉnh hai bản vẽ';
        bpBtn.addEventListener('click', () => {
          audio.playUiClick();
          closeModal({ resumeLock: false });
          openBlueprintModal();
        });
        actions.appendChild(bpBtn);
      }
      if (state.flags.found_phuc_tape || state.evidence.includes('ev_phuc_tape')) {
        const tapeBtn = document.createElement('button');
        tapeBtn.className = 'btn btn-accent';
        tapeBtn.type = 'button';
        tapeBtn.textContent = 'Mở máy cassette — Băng của Phúc';
        tapeBtn.addEventListener('click', () => {
          audio.playUiClick();
          closeModal({ resumeLock: false });
          openCassetteModal();
        });
        actions.appendChild(tapeBtn);
      }
      body.appendChild(actions);
    }

    openModal('Vật chứng', body, { dockTab: 'evidence' });
  }

  function openNotebookModal() {
    if (isRoomTransitioning()) return;
    setPaused(false);
    const state = getState();
    const body = document.createElement('div');
    body.className = 'foyer-list-modal';
    const meta = document.createElement('p');
    meta.className = 'foyer-meta';
    meta.textContent = `${state.notes.length} ghi chú trong hồ sơ`;
    body.appendChild(meta);

    if (state.notes.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'foyer-body-text';
      empty.textContent =
        'Hãy nói chuyện với Khoa và kiểm tra đồng hồ, bảng thông báo hoặc sơ đồ.';
      body.appendChild(empty);
    } else {
      const list = document.createElement('ul');
      list.className = 'foyer-list';
      for (const note of state.notes) {
        const li = document.createElement('li');
        li.className = 'foyer-list-item';
        const certainty = NOTE_CERTAINTY_LABELS[note.certainty] || 'Ghi chú';
        const strong = document.createElement('strong');
        strong.textContent = `${note.tag} • ${certainty}`;
        const p = document.createElement('p');
        p.textContent = note.text;
        li.append(strong, p);
        list.appendChild(li);
      }
      body.appendChild(list);
    }

    if (state.testimonies.length > 0) {
      const tMeta = document.createElement('p');
      tMeta.className = 'foyer-meta';
      tMeta.textContent = `Lời khai nhân chứng (${state.testimonies.length})`;
      const tList = document.createElement('ul');
      tList.className = 'foyer-list';
      for (const t of state.testimonies) {
        const li = document.createElement('li');
        li.className = 'foyer-list-item';
        const strong = document.createElement('strong');
        strong.textContent = `${t.speaker} • ${t.isRevised ? 'Đã sửa lời khai' : 'Lời khai đầu'}`;
        const p = document.createElement('p');
        p.textContent = t.summary;
        li.append(strong, p);
        tList.appendChild(li);
      }
      body.append(tMeta, tList);
    }

    const actions = document.createElement('div');
    actions.className = 'foyer-modal-actions';
    if (
      state.flags.inspected_stage_sound ||
      state.flags.found_speaker_wire ||
      state.flags.inspected_wall_speaker
    ) {
      const compareBtn = document.createElement('button');
      compareBtn.className = 'btn btn-accent';
      compareBtn.type = 'button';
      compareBtn.textContent = 'Mở Câu đố 3 — So sánh âm thanh';
      compareBtn.addEventListener('click', () => {
        audio.playUiClick();
        closeModal({ resumeLock: false });
        openSoundCompareModal();
      });
      actions.appendChild(compareBtn);
    }
    if (canOpenTimelinePuzzle()) {
      const tlBtn = document.createElement('button');
      tlBtn.className = 'btn btn-primary';
      tlBtn.type = 'button';
      tlBtn.textContent = state.flags.solved_timeline
        ? 'Xem lại Câu đố 4 — Dòng thời gian'
        : 'Mở Câu đố 4 — Dòng thời gian';
      tlBtn.addEventListener('click', () => {
        audio.playUiClick();
        closeModal({ resumeLock: false });
        openTimelineModal();
      });
      actions.appendChild(tlBtn);
    }
    if (canOpenDeductionBoard(state)) {
      const dedBtn = document.createElement('button');
      dedBtn.className = 'btn btn-accent';
      dedBtn.type = 'button';
      dedBtn.textContent = state.flags.submitted_final_deduction
        ? 'Xem màn kết Tập 1'
        : 'Mở Câu đố 5 — Bảng suy luận';
      dedBtn.addEventListener('click', () => {
        audio.playUiClick();
        closeModal({ resumeLock: false });
        if (getState().flags.submitted_final_deduction) openEndingModal({ fromDock: true });
        else openDeductionModal();
      });
      actions.appendChild(dedBtn);
    }
    if (actions.childElementCount > 0) body.appendChild(actions);

    openModal('Sổ tay điều tra', body, { dockTab: 'notebook' });
  }

  function openDeductionFromDock() {
    const state = getState();
    if (isRoomTransitioning() || !canOpenDeductionBoard(state)) return false;
    setPaused(false);
    if (state.flags.submitted_final_deduction) openEndingModal({ fromDock: true });
    else openDeductionModal();
    return true;
  }

  const dispose = () => {
    puzzleGlyphObserver?.disconnect();
    puzzleGlyphObserver = null;
  };

  return {
    isAnyModalOpen,
    isModalOpen,
    isDialogueModalOpen,
    isPuzzleModalOpen,
    getActiveDockModal,
    captureReturnFocus,
    focusFirstInContainer,
    syncDockActiveState,
    syncToastPlacement,
    resetModalLockState,
    openModal,
    closeModal,
    closePuzzleModal,
    canOpenTimelinePuzzle,
    openBlueprintModal,
    openLightPuzzleModal,
    openSoundCompareModal,
    openCassetteModal,
    openTimelineModal,
    openDeductionModal,
    openEndingModal,
    openTitleSettingsModal,
    openHintModal,
    openMapModal,
    openTrainTicketModal,
    openEvidenceModal,
    openNotebookModal,
    openDeductionFromDock,
    dispose,
  };
}

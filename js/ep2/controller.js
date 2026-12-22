// Bộ điều khiển gameplay cho Tập 2 — Ga Bạch Liễu (dùng chung giao diện & âm thanh của Tập 1).
import {
  EP2_CHAPTERS,
  EP2_CHARACTERS,
  EP2_DIALOGUES,
  EP2_EVIDENCE,
  EP2_EVIDENCE_BY_ID,
  EP2_HINTS,
  EP2_INTRO_TAG,
  EP2_INTRO_TEXT,
  EP2_SCENES,
  EP2_SCENE_ORDER,
  EP2_TIMELINE_CARDS,
  EP2_TIMELINE_SLOTS,
} from './data.js';
import {
  NOTE_CERTAINTY_LABELS,
  addEp2Evidence,
  addNote,
  addTestimony,
  canConfrontLinh,
  canConfrontMinh,
  canConfrontTung,
  canEnterEchoCar,
  canOpenEp2DeductionBoard,
  canSubmitEp2FinalDeduction,
  createEp2InitialState,
  deserializeEp2State,
  getEp2ActiveHintContext,
  getEp2CurrentChapter,
  getEp2DeductionBoardMissingSteps,
  getEp2EchoCarMissingSteps,
  getEp2SceneLockHint,
  isEp2SceneUnlocked,
  serializeEp2State,
  syncEp2InteriorUnlock,
  upsertNote,
} from './state.js';
import {
  getEp2SceneImageSpec,
  renderEp2EvidenceSvg,
  renderEp2LegacySceneSvg,
  renderEp2MapSvg,
  renderEp2PortraitSvg,
  renderEp2SceneSvg,
} from './art.js';
import { renderTally13Svg } from '../art.js';
import { getEp2DialogueAnchor } from './ui-layout.js';
import {
  renderEp2DeductionBoard,
  renderEp2RadioTuningPuzzle,
  renderEp2SignalCircuitPuzzle,
  renderEp2TicketAuditPuzzle,
  renderEp2TimelinePuzzle,
} from './puzzles.js';

export function createEp2Controller(host) {
  function getState() {
    return host.getState();
  }

  function collectEvidence(id, toastText) {
    const state = getState();
    const added = addEp2Evidence(state, id);
    const item = EP2_EVIDENCE_BY_ID[id];
    if (added) {
      host.showToast(toastText || `Đã lưu vật chứng: ${item.name}`);
      host.saveGame(false);
    }
    host.updateHud();
    return item;
  }

  function tryUnlockInterior() {
    const state = getState();
    if (!syncEp2InteriorUnlock(state)) return false;
    const prevAutoSaveChapter = state.lastAutoSaveChapter;
    host.maybeAutoSaveChapter();
    if (state.lastAutoSaveChapter === prevAutoSaveChapter) {
      host.saveGame(false);
    }
    host.showToast('Đã mở Phòng trực ga & Trạm gác ghi.');
    return true;
  }

  function handleLinhClick() {
    const state = getState();
    const f = state.flags;

    if (!f.talked_to_linh) {
      host.playDialogue(EP2_DIALOGUES.linh_intro, () => {
        f.talked_to_linh = true;
        addNote(
          state,
          'note2_linh_intro',
          'Linh nói chuyến tàu dừng ba đêm nay là do điện cũ tự chập; mở lối vào Phòng trực và Trạm gác ghi sau khi xem lịch chạy.',
          'Lời khai',
          'testimony'
        );
        addTestimony(state, 'test_linh_1', 'Linh', 'Khai không ai đụng vào cột đèn tín hiệu S-2; đổ cho chập điện hoặc chuyện năm 2013.');
        const unlockedNow = tryUnlockInterior();
        if (unlockedNow) {
          host.showLine(
            'linh',
            '“Bạn đã kiểm tra bảng lịch chạy rồi — tôi mở cửa hành lang Phòng trực ga và Trạm gác ghi ngay bây giờ.”',
            [
              { label: 'Vào Phòng trực ga', cls: 'btn-sm btn-primary', onClick: () => host.navigate('station_office') },
              { label: 'Sang Quầy vé phòng chờ', cls: 'btn-sm', onClick: () => host.navigate('waiting_room') },
            ]
          );
        } else {
          host.showLine('linh', '“Bảng lịch chạy nằm ngay cạnh mái che sân ga. Kiểm tra xong tôi sẽ mở cửa Phòng trực và Trạm gác ghi.”', [
            { label: 'Sang Quầy vé phòng chờ', cls: 'btn-sm btn-primary', onClick: () => host.navigate('waiting_room') },
          ]);
          host.saveGame(false);
        }
        host.renderScene();
      });
      return;
    }

    if (canConfrontLinh(state) && !f.confronted_linh) {
      host.playDialogue(EP2_DIALOGUES.linh_confront, () => {
        f.confronted_linh = true;
        addTestimony(
          state,
          'test_linh_1',
          'Linh',
          'Thú nhận lén kéo cần cơ khí S-2 lúc 23:54 ba đêm liên tiếp để trì hoãn việc tháo dỡ ga. Chịu trách nhiệm trong biên bản; khẳng định không tạo ra ánh đèn tự sáng lúc 00:13.',
          true
        );
        upsertNote(
          state,
          'note2_linh_confess',
          'Linh kéo cần S-2 lúc 23:54 (lớp con người năm 2026) — tách biệt hoàn toàn khỏi hiện tượng 00:13.',
          'Lời khai',
          'testimony'
        );
        host.showToast('Đã đối chất Linh! Giờ hãy kiểm tra Trạm gác ghi và mạch cảm biến ray 2.');
        host.maybeAutoSaveChapter();
        host.saveGame(false);
        host.renderScene();
      });
      return;
    }

    if (f.confronted_linh) {
      host.showLine(
        'linh',
        '“Tôi nhận trách nhiệm việc kéo cần S-2 lúc 23:54. Còn ánh bảng báo toa tự sáng lúc 00:13 khi cắt cầu dao — bạn hãy tự kiểm tra phiếu đo trong Trạm gác ghi.”',
        f.unlocked_interior
          ? [{ label: 'Lên Trạm gác ghi', cls: 'btn-sm btn-primary', onClick: () => host.navigate('signal_box') }]
          : []
      );
      return;
    }

    host.showLine(
      'linh',
      '“Tôi không biết vì sao chuyến tàu dừng ngoài lịch đâu. Nếu cần kiểm chứng, bạn cứ đối chiếu biên bản tổ lái và sổ chìa khóa.”',
      [
        {
          label: 'Đối chất Linh',
          cls: 'btn-sm btn-accent',
          onClick: () => host.showLine('investigator', 'Cần thu đủ 4 chứng cứ trước khi đối chất Linh: Biên bản tổ lái, Ảnh đèn S-2, Sổ giao chìa Trạm gác ghi và Găng tay dính dầu.'),
        },
      ]
    );
  }

  function handleTungClick() {
    const state = getState();
    const f = state.flags;

    if (!f.talked_to_tung) {
      host.playDialogue(EP2_DIALOGUES.tung_first, () => {
        f.talked_to_tung = true;
        addTestimony(state, 'test_tung_1', 'Tùng', 'Khai đêm 14 rạng sáng 15/11/2013 chỉ mất điện thoáng qua rồi tàu chạy bình thường, không nhớ gì về vé ghế 13.');
        host.saveGame(false);
        host.renderScene();
      });
      return;
    }

    if (canConfrontTung(state) && f.solved_ticket_audit && !f.confronted_tung) {
      host.playDialogue(EP2_DIALOGUES.tung_confront, () => {
        f.confronted_tung = true;
        addTestimony(
          state,
          'test_tung_1',
          'Tùng',
          'Xác nhận vé ghế 13 chưa từng qua kìm bấm BL-02. Đêm 14 rạng sáng 15/11/2013: lúc 00:13 nghe tiếng phanh tàu trên ray số 2 trống; 00:52 tàu thật vào ray số 1 chỉ thu 12 cuống vé. Không biết tên dòng #13.',
          true
        );
        upsertNote(
          state,
          'note2_tung_revised',
          'Vé ghế 13 của Phúc chưa từng qua kìm BL-02. Tàu thật vào ray 1 lúc 00:52 (12 cuống vé); lúc 00:13 có tiếng phanh ở ray 2 trống.',
          'Lời khai',
          'testimony'
        );
        host.showToast('Đã có lời khai sửa đổi của ông Tùng về vé ghế 13 và ray số 2!');
        host.maybeAutoSaveChapter();
        host.saveGame(false);
        host.renderScene();
      });
      return;
    }

    const actions = [];
    if (state.evidence.includes('ev2_punch_register') && state.evidence.includes('ev2_phuc_ticket_ref')) {
      actions.push({ label: 'Mở đối chiếu vé ghế 13', cls: 'btn-sm btn-accent', onClick: openTicketAuditModal });
    }
    if (!f.confronted_tung) {
      actions.push({
        label: 'Hỏi lại ông Tùng',
        cls: 'btn-sm',
        onClick: () => host.showLine('investigator', 'Cần thu Hồ sơ bàn giao (ảnh vé ghế 13), mẫu Kìm BL-02, Bảng phân ca 2013 và hoàn thành đối chiếu vé để thuyết phục ông Tùng nói rõ.'),
      });
    }
    host.showLine(
      'tung',
      f.confronted_tung
        ? '“Vé ghế 13 không có vết tam giác của kìm BL-02 thì chưa từng qua tay tôi. Còn dòng #13 trong sổ trực, bạn phải hỏi ông Minh.”'
        : '“Khách mua vé rồi bỏ chuyến không hiếm. Đừng hỏi suông khi chưa có bằng chứng đối chiếu.”',
      actions
    );
  }

  function handleMinhClick() {
    const state = getState();
    const f = state.flags;

    if (!f.talked_to_minh) {
      host.playDialogue(EP2_DIALOGUES.minh_first, () => {
        f.talked_to_minh = true;
        addTestimony(state, 'test_minh_1', 'Minh', 'Khẳng định sổ sách đêm 14 rạng sáng 15/11/2013 khớp đủ 12 hành khách và 12 cuống vé.');
        host.saveGame(false);
        host.renderScene();
      });
      return;
    }

    if (canConfrontMinh(state) && !f.confronted_minh) {
      host.playDialogue(EP2_DIALOGUES.minh_confront, () => {
        f.confronted_minh = true;
        addTestimony(
          state,
          'test_minh_1',
          'Minh',
          'Thừa nhận cạo xóa dòng #13, sửa tổng 13→12 và cất phiếu có dấu 13 nét vào hộc gác ghi vì sợ ga bị kỷ luật năm 2013. Nhận trách nhiệm; không biết người bị xóa có phải Phúc hay không.',
          true
        );
        upsertNote(
          state,
          'note2_minh_confess',
          'Ông Minh đã xóa dòng #13 trong sổ 2013 (lỗi che giấu có chủ ý). Danh tính người bị xóa vẫn CHƯA BIẾT — không tự đồng nhất với Phúc.',
          'Lời khai',
          'testimony'
        );
        host.showToast('Đã đối chất ông Minh! Kiểm tra lại khe sương ray số 2 ở Sân ga.');
        host.maybeAutoSaveChapter();
        host.updateHud();
        if (canOpenEp2DeductionBoard(state)) {
          host.showToast('Đã hoàn tất điều tra! Bảng suy luận cuối tập đã mở.');
        } else {
          const missing = getEp2DeductionBoardMissingSteps(state);
          host.showToast(`Đã đối chất ông Minh! Hoàn tất thêm để mở Bảng suy luận: ${missing.join('; ')}.`);
        }
        host.saveGame(false);
        host.renderScene();
      });
      return;
    }

    if (f.confronted_minh) {
      const actions = [];
      if (canOpenEp2DeductionBoard(state)) {
        actions.push({ label: 'Mở Bảng suy luận', cls: 'btn-sm btn-accent', onClick: openDeductionModal });
      } else if (!f.solved_radio_tuning && f.found_dead_radio) {
        actions.push({ label: 'Mở Đài thu sóng', cls: 'btn-sm btn-primary', onClick: openRadioModal });
      } else if (f.solved_radio_tuning && !f.solved_timeline) {
        actions.push({ label: 'Mở Dòng thời gian', cls: 'btn-sm btn-primary', onClick: openTimelineModal });
      }
      host.showLine(
        'minh',
        '“Tôi nhận trách nhiệm sửa sổ từ 13 thành 12. Còn dấu 13 nét ở lề sổ và tờ phiếu bị tẩy tên — tôi thật sự không biết đó là ai.”',
        actions
      );
      return;
    }

    host.showLine(
      'minh',
      '“Hồ sơ nào cũng có chữ ký của tôi. Muốn nói sổ 2013 bị sửa thì đưa chứng cứ đầy đủ ra đây.”',
      [
        {
          label: 'Đối chất ông Minh',
          cls: 'btn-sm btn-accent',
          onClick: () => host.showLine('investigator', 'Cần thu đủ Sổ hành khách 2013, Giấy nhắc tay của Minh, Phiếu lưu cất dòng #13 (hộc thép Trạm gác ghi) và mẫu Kìm BL-02.'),
        },
      ]
    );
  }

  function handleEchoTrackClick() {
    const state = getState();
    const f = state.flags;

    if (!canEnterEchoCar(state)) {
      const missing = getEp2EchoCarMissingSteps(state);
      host.showLine('investigator', `Làn sương trên ray số 2 còn khép chặt. Cần hoàn tất: ${missing.join('; ')}.`);
      return;
    }

    if (!f.opened_echo_car) {
      f.opened_echo_car = true;
      host.audio.playTrainBrake();
      host.triggerFlash();
      host.triggerShake();
      host.showSubtitle('[tiếng phanh tàu không rõ nguồn]', 'Màn sương ray số 2 tách ra — bóng toa tàu cuối lặng lẽ hiện lên lúc 00:13.');
      host.showLine(
        'echo',
        '“Cánh cửa toa số 13 hé mở giữa màn sương — không có ánh đèn từ nguồn điện của ga.”',
        [{ label: 'Bước vào Toa tàu cuối (00:13)', cls: 'btn-sm btn-accent', onClick: enterEchoCar }]
      );
      host.maybeAutoSaveChapter();
      host.saveGame(false);
      host.renderScene();
      return;
    }

    enterEchoCar();
  }

  function enterEchoCar() {
    const state = getState();
    host.saveGame(false);
    state.flags.entered_echo_car = true;
    state.echoActive = true;
    state.echoTimerSec = 45;
    state.echoBeat = 1;
    host.audio.playRealEcho();
    host.triggerFlash();
    host.showSubtitle('[tiếng phanh tàu không rõ nguồn]', 'Sương lạnh tràn dọc ray số 2. Bảng báo toa dừng ở 00:13 — bạn có 45 giây trước khi cửa toa khép lại.');
    host.navigate('echo_car');
    host.startEchoTimer({
      sceneId: 'echo_car',
      onBeatChange: (beat) => {
        if (beat === 2) {
          host.showSubtitle('[tiếng vọng không rõ nguồn]', 'Ngoài ô cửa kính giữa, một bóng dáng tối quay lưng thoáng hiện trong sương rồi mờ dần — không lộ mặt.');
        } else if (beat === 3) {
          host.showSubtitle('[nhiễu sóng radio]', 'Cửa toa sau lưng biến mất thành vách thép liền mạch. Tiếng rè phát thanh vọng lại từ chiếc đài cũ.');
        }
      },
      onExpire: () => leaveEchoCar('Tiếng vọng 00:13 tạm tắt sau 45 giây. Bạn không bị khóa — bấm lại vào khe sương ray số 2 để quay vào lấy đủ vật chứng.'),
    });
  }

  function leaveEchoCar(message) {
    host.stopEchoTimer();
    host.audio.muteAmbientForEcho(false);
    host.navigate('station_platform');
    host.showToast(message);
  }

  function getHotspots(sceneId) {
    const state = getState();
    const f = state.flags;
    const has = (id) => state.evidence.includes(id);

    switch (sceneId) {
      case 'station_platform':
        return [
          {
            id: 'ep2_clock',
            label: 'Đồng hồ sân ga 00:13',
            x: 49.2,
            y: 18.1,
            w: 11,
            h: 18,
            done: f.inspected_station_clock,
            onClick: () => {
              host.audio.playClockChime();
              f.inspected_station_clock = true;
              collectEvidence('ev2_station_clock');
              addNote(state, 'note2_clock', 'Đồng hồ mái che dừng ở 00:13, kính nguyên vẹn — trùng mốc với Nhà Hát Màn Đen.', 'Thời gian');
              host.showSubtitle('[âm thanh đồng hồ]', 'Chuông sân ga gõ một tiếng ngắn dù kim đứng im ở 00:13.');
              host.showLine('investigator', 'Đồng hồ sân ga đứng đúng 00:13. Lớp sương bám đều, không có dấu hiệu mới bị tháo chỉnh.');
              host.renderScene();
            },
          },
          {
            id: 'ep2_linh',
            label: 'Linh (Gác ghi)',
            x: 19.1,
            y: 62.8,
            w: 9,
            h: 41,
            done: f.talked_to_linh && f.confronted_linh,
            onClick: handleLinhClick,
          },
          {
            id: 'ep2_briefcase',
            label: 'Cặp hồ sơ bàn giao (Tập 1)',
            x: 42.9,
            y: 70.2,
            w: 10,
            h: 14,
            done: f.found_ticket_ref,
            onClick: () => {
              f.found_ticket_ref = true;
              const ev = collectEvidence('ev2_phuc_ticket_ref');
              addNote(state, 'note2_handoff', 'Ảnh vé ghế 13 bàn giao từ Tập 1: mép vé nguyên vẹn, có dấu 13 nét. Lời nhắc của Khoa cần kiểm chứng độc lập.', 'Liên tập');
              host.showLine('investigator', ev.text);
              host.renderScene();
            },
          },
          {
            id: 'ep2_signal',
            label: 'Cột đèn tín hiệu S-2',
            x: 12.8,
            y: 29.0,
            w: 8,
            h: 22,
            done: f.inspected_signal_photo,
            onClick: () => {
              f.inspected_signal_photo = true;
              host.audio.playSwitchLever();
              const ev = collectEvidence('ev2_signal_photo');
              addNote(state, 'note2_s2', 'Đèn S-2 bật đỏ kèm vết trầy kim loại mới trên khóa hộp cần cơ khí.', 'Thiết bị 2026');
              host.showSubtitle('[tín hiệu đường sắt]', 'Đèn tín hiệu S-2 hắt ánh đỏ xuống lớp sương đặc. Trên vỏ khóa sắt có vết trầy mới.');
              host.showLine('investigator', ev.text);
              host.renderScene();
            },
          },
          {
            id: 'ep2_timetable',
            label: 'Bảng lịch chạy chuyến cuối',
            x: 61.1,
            y: 46.2,
            w: 17,
            h: 18,
            done: f.inspected_timetable,
            onClick: () => {
              f.inspected_timetable = true;
              const addedEvidence = addEp2Evidence(state, 'ev2_timetable');
              const unlockedNow = tryUnlockInterior();
              if (addedEvidence && !unlockedNow) {
                host.showToast(`Đã lưu vật chứng: ${EP2_EVIDENCE_BY_ID.ev2_timetable.name}`);
                host.saveGame(false);
              }
              host.updateHud();
              host.showLine('investigator', 'Lịch 2026 không có lệnh dừng khách tại Bạch Liễu. Việc chuyến tàu đêm dừng ở đây là hoàn toàn ngoài lịch.');
              host.renderScene();
            },
          },
          {
            id: 'ep2_track2',
            label: f.opened_echo_car ? 'Toa tàu cuối (00:13)' : 'Khe sương ray số 2',
            x: 91.0,
            y: 66.0,
            w: 16,
            h: 46,
            echo: true,
            done: f.found_radio_slip && f.found_dead_radio,
            onClick: handleEchoTrackClick,
          },
        ];

      case 'waiting_room':
        return [
          {
            id: 'ep2_tung',
            label: 'Ông Tùng (Soát vé)',
            x: 63.6,
            y: 45.5,
            w: 13,
            h: 25,
            done: f.confronted_tung,
            onClick: handleTungClick,
          },
          {
            id: 'ep2_punch',
            label: 'Kìm bấm vé BL-02',
            x: 69.8,
            y: 59.5,
            w: 11,
            h: 10,
            done: f.solved_ticket_audit,
            onClick: () => {
              collectEvidence('ev2_punch_register');
              addNote(state, 'note2_punch', 'Kìm BL-02 cắt lỗ tam giác khuyết lệch 2 mm. Mọi vé qua cổng đêm 14 rạng sáng 15/11/2013 đều bấm cùng mẫu.', 'Soát vé');
              if (!has('ev2_phuc_ticket_ref')) {
                host.showLine('investigator', 'Đây là kìm bấm BL-02. Hãy lấy ảnh vé ghế 13 trong Cặp hồ sơ bàn giao ở Sân ga để đối chiếu.');
                host.renderScene();
                return;
              }
              openTicketAuditModal();
            },
          },
          {
            id: 'ep2_mailbox',
            label: 'Hòm thư tổ lái tàu',
            x: 13.5,
            y: 43.2,
            w: 10,
            h: 21,
            done: has('ev2_driver_report'),
            onClick: () => {
              const ev = collectEvidence('ev2_driver_report');
              addNote(state, 'note2_driver', 'Tàu đêm dừng khẩn vì tín hiệu đỏ cơ khí tại cột S-2 lúc 23:54 (không phải 00:13).', 'Thiết bị 2026');
              host.showLine('investigator', ev.text);
              host.renderScene();
            },
          },
          {
            id: 'ep2_shift',
            label: 'Bảng phân ca 2013',
            x: 90.2,
            y: 36.5,
            w: 18,
            h: 35,
            done: has('ev2_shift_sheet'),
            onClick: () => {
              const ev = collectEvidence('ev2_shift_sheet');
              addNote(state, 'note2_shift', 'Chuyến cuối năm 2013 vào ray số 1 lúc 00:52; ông Tùng chỉ thu 12 cuống vé.', 'Nhân chứng');
              host.showLine('investigator', ev.text);
              host.renderScene();
            },
          },
        ];

      case 'station_office':
        return [
          {
            id: 'ep2_minh',
            label: 'Ông Minh (Trưởng ga)',
            x: 44.5,
            y: 48.5,
            w: 19,
            h: 38,
            done: f.confronted_minh,
            onClick: handleMinhClick,
          },
          {
            id: 'ep2_ledger',
            label: 'Sổ hành khách 2013',
            x: 34.1,
            y: 71.5,
            w: 19,
            h: 13,
            done: has('ev2_passenger_ledger'),
            onClick: () => {
              const ev = collectEvidence('ev2_passenger_ledger');
              addNote(state, 'note2_ledger', 'Tổng sổ 13→12, dòng #13 bị cạo trắng kèm dấu 13 nét ở lề. Chưa chứng minh dòng #13 là Phúc.', 'Che giấu 2013', 'unknown');
              host.showLine('investigator', ev.text);
              host.renderScene();
            },
          },
          {
            id: 'ep2_cabinet',
            label: 'Tủ hồ sơ (Giấy nhắc của Minh)',
            x: 11.0,
            y: 56.0,
            w: 15,
            h: 58,
            done: has('ev2_minh_memo'),
            onClick: () => {
              const ev = collectEvidence('ev2_minh_memo');
              addNote(state, 'note2_minh_memo', 'Giấy nhắc tay: “Đừng nộp dòng thứ 13 kẻo ga bị kiểm tra. Tạm cất phiếu lạ vào hộc gác ghi.”', 'Che giấu 2013');
              host.showLine('investigator', ev.text);
              host.renderScene();
            },
          },
          {
            id: 'ep2_keys',
            label: 'Bảng giao chìa Trạm gác ghi',
            x: 91.9,
            y: 31.8,
            w: 12,
            h: 38,
            done: has('ev2_switch_key_log'),
            onClick: () => {
              const ev = collectEvidence('ev2_switch_key_log');
              addNote(state, 'note2_keys', 'Linh ký mượn chìa Trạm gác ghi đúng 3 đêm 12–14/11/2026.', 'Thiết bị 2026');
              host.showLine('investigator', ev.text);
              host.renderScene();
            },
          },
        ];

      case 'signal_box':
        return [
          {
            id: 'ep2_gloves',
            label: 'Cần S-2 & Găng tay dính dầu',
            x: 27.1,
            y: 72.0,
            w: 24,
            h: 44,
            done: has('ev2_grease_gloves'),
            onClick: () => {
              host.audio.playSwitchLever();
              const ev = collectEvidence('ev2_grease_gloves');
              addNote(state, 'note2_gloves', 'Đôi găng cỡ nhỏ dính dầu mỡ tươi đặt ngay sau cần cơ khí S-2.', 'Thiết bị 2026');
              host.showLine('investigator', ev.text);
              host.renderScene();
            },
          },
          {
            id: 'ep2_console',
            label: f.solved_signal_circuit ? 'Bảng mạch tín hiệu (Đã mở)' : 'Bảng mạch tín hiệu (Câu đố)',
            x: 57.0,
            y: 56.2,
            w: 22,
            h: 15,
            done: f.solved_signal_circuit,
            onClick: openSignalCircuitModal,
          },
          {
            id: 'ep2_drawer',
            label: 'Hộc thép lưu phiếu 2013',
            x: 62.4,
            y: 70.5,
            w: 11,
            h: 14,
            done: f.inspected_signal_log_2013 && has('ev2_archive_stub'),
            onClick: () => {
              if (!f.solved_signal_circuit) {
                host.showLine('investigator', 'Hộc thép đang khóa chốt điện. Hãy giải mạch tín hiệu 4 bước trên bảng điều khiển.');
                return;
              }
              f.inspected_signal_log_2013 = true;
              const logEv = collectEvidence('ev2_signal_log_2013');
              collectEvidence('ev2_archive_stub');
              addNote(state, 'note2_siglog', 'Cảm biến ray 2 báo có toa dừng lúc 00:13–00:26 năm 2013 dù mất điện. Kèm phiếu lưu tẩy tên có dấu 13 nét.', 'Kỹ thuật');
              host.showLine('investigator', `${logEv.text} — Bên cạnh là Phiếu lưu cất dòng #13 bị tẩy tên, góc có dấu 13 nét gạch.`);
              host.renderScene();
            },
          },
          {
            id: 'ep2_breaker',
            label: 'Tủ cầu dao (Phiếu đo rơ-le)',
            x: 90.2,
            y: 45.0,
            w: 15,
            h: 32,
            done: has('ev2_relay_check'),
            onClick: () => {
              const ev = collectEvidence('ev2_relay_check');
              addNote(state, 'note2_relay', 'Cầu dao tổng đã ngắt nhưng bảng báo toa ray số 2 vẫn tự sáng lúc 00:13.', 'Kỹ thuật', 'unknown');
              host.showLine('investigator', ev.text);
              host.renderScene();
            },
          },
        ];

      case 'echo_car':
        return [
          {
            id: 'ep2_radio',
            label: 'Đài thu sóng không pin',
            x: 65.4,
            y: 57.2,
            w: 12,
            h: 17,
            echo: true,
            done: f.found_dead_radio && f.solved_radio_tuning,
            onClick: () => {
              f.found_dead_radio = true;
              host.audio.playRadioStatic();
              collectEvidence('ev2_dead_radio');
              host.showSubtitle('[nhiễu sóng radio]', 'Khoang pin trống rỗng nhưng kim dò sóng vẫn rung nhẹ khi tiếng vọng chạy qua.');
              host.showLine('investigator', 'Chiếc đài hoàn toàn không có pin hay dây nguồn.', [
                { label: 'Dò tần số trên đài', cls: 'btn-sm btn-accent', onClick: openRadioModal },
              ]);
              host.renderScene();
            },
          },
          {
            id: 'ep2_slip',
            label: 'Phiếu hành khách dưới bàn',
            x: 57.0,
            y: 69.8,
            w: 9,
            h: 10,
            echo: true,
            done: f.found_radio_slip,
            onClick: () => {
              f.found_radio_slip = true;
              const ev = collectEvidence('ev2_radio_slip');
              addNote(
                state,
                'note2_radio_slip',
                'Phiếu không tên có dấu 13 nét; mặt sau ghi tần số FM 91.3 • Kênh Đêm (Đài Khuya). Không chứng minh thuộc về Phúc.',
                'Toa 00:13',
                'unknown'
              );
              host.showLine('investigator', ev.text, [
                { label: 'Dò tần số FM 91.3', cls: 'btn-sm btn-accent', onClick: openRadioModal },
              ]);
              host.maybeAutoSaveChapter();
              host.renderScene();
            },
          },
          {
            id: 'ep2_leave_car',
            label: state.echoBeat >= 3 ? 'Thoát qua khe tiếng vọng' : 'Quay lại Sân ga',
            x: 18.0,
            y: 51.2,
            w: 16,
            h: 52,
            done: false,
            onClick: () => leaveEchoCar('Bạn đã rời Toa tàu cuối 00:13 an toàn. Có thể quay lại bất cứ lúc nào qua khe sương ray số 2.'),
          },
        ];

      default:
        return [];
    }
  }

  function openTicketAuditModal() {
    const state = getState();
    host.openModal('Câu đố 1 — Đối chiếu vé ghế 13 & kìm BL-02', (body) => {
      renderEp2TicketAuditPuzzle(body, {
        state,
        onSolve: () => {
          state.flags.solved_ticket_audit = true;
          addNote(state, 'note2_audit_done', 'Đã xác nhận: vé ghế 13 nguyên mép, chưa từng qua kìm bấm BL-02.', 'Soát vé');
          host.maybeAutoSaveChapter();
          host.saveGame(false);
          host.renderScene();
        },
        onSave: () => host.saveGame(false),
      });
    });
  }

  function openSignalCircuitModal() {
    const state = getState();
    host.openModal('Câu đố 2 — Khôi phục mạch tín hiệu & mở hộc thép', (body) => {
      renderEp2SignalCircuitPuzzle(body, {
        state,
        onSolve: () => {
          state.flags.solved_signal_circuit = true;
          host.audio.playSwitchLever();
          addNote(state, 'note2_circuit_done', 'Đã khôi phục mạch cảm biến ray 2 và mở chốt hộc thép lưu phiếu 2013.', 'Kỹ thuật');
          host.saveGame(false);
          host.renderScene();
        },
        onWrong: () => {
          host.audio.playSwitchLever();
          host.triggerFlash();
          host.saveGame(false);
        },
        onSave: () => host.saveGame(false),
      });
    });
  }

  function openRadioModal() {
    const state = getState();
    host.openModal('Câu đố 3 — Dò tần số Đài Khuya', (body) => {
      renderEp2RadioTuningPuzzle(body, {
        state,
        onPlayStatic: () => host.audio.playRadioStatic(),
        onSolve: () => {
          state.flags.solved_radio_tuning = true;
          host.audio.playRealEcho();
          host.showSubtitle('[tần số FM 91.3 — Kênh Đêm]', '“...đèn đỏ không dừng được chuyến này... hãy tìm phòng máy đã mất điện... Đài Khuya...”');
          addNote(state, 'note2_radio_solved', 'Tín hiệu FM 91.3 • Kênh Đêm chỉ thẳng sang Đài Khuya (Hồ Sơ 3).', 'Móc nối series', 'confirmed');
          host.updateHud();
          if (canOpenEp2DeductionBoard(state) && !state.flags.submitted_final_deduction) {
            host.showToast('Đã hoàn tất điều tra! Bảng suy luận cuối tập đã mở.');
          }
          host.saveGame(false);
          host.renderScene();
        },
        onSave: () => host.saveGame(false),
      });
    });
  }

  function openTimelineModal() {
    const state = getState();
    host.openModal('Câu đố 4 — Dựng dòng thời gian Ga Bạch Liễu', (body) => {
      renderEp2TimelinePuzzle(body, {
        state,
        onSolve: () => {
          state.flags.solved_timeline = true;
          addNote(state, 'note2_tl_done', 'Đã chốt dòng thời gian Ga Bạch Liễu (23:58 → 00:13 → 00:26 → 00:52 → Xóa #13 → 2026: 23:54).', 'Thời gian');
          host.updateHud();
          if (canOpenEp2DeductionBoard(state) && !state.flags.submitted_final_deduction) {
            host.showToast('Đã hoàn tất điều tra! Bảng suy luận cuối tập đã mở.');
          }
          host.saveGame(false);
        },
        onSave: () => host.saveGame(false),
      });
    });
  }

  function openDeductionModal() {
    const state = getState();
    if (!canOpenEp2DeductionBoard(state)) {
      const missing = getEp2DeductionBoardMissingSteps(state);
      host.showToast(`Bảng suy luận chỉ mở sau khi hoàn tất điều tra. Còn thiếu: ${missing.join('; ')}.`);
      return;
    }
    host.openModal('Câu đố 5 — Bảng suy luận & Kết luận Tập 2', (body) => {
      renderEp2DeductionBoard(body, {
        state,
        onGroupsSolved: () => {
          state.flags.solved_deduction_groups = true;
          host.saveGame(false);
        },
        onFinalSolved: () => {
          state.flags.submitted_final_deduction = true;
          host.saveGame(false);
          host.closeModal();
          host.setScreen('ending');
        },
        onOpenTimeline: openTimelineModal,
        onOpenRadio: openRadioModal,
        onGoPlatform: () => {
          host.closeModal();
          host.navigate('station_platform');
        },
        onGoOffice: () => {
          host.closeModal();
          host.navigate('station_office');
        },
        onSave: () => host.saveGame(false),
      });
    });
  }

  function openNotebookModal() {
    const state = getState();
    host.openModal('Sổ tay điều tra — Ga Bạch Liễu', (body) => {
      let tab = 'notes';
      body.innerHTML = `<div class="tabs">
        <button type="button" class="tab-btn active" data-tab="notes">Ghi chú (${state.notes.length})</button>
        <button type="button" class="tab-btn" data-tab="testimony">Lời khai (${state.testimonies.length})</button>
        <button type="button" class="tab-btn" data-tab="timeline">Dòng thời gian</button>
        <button type="button" class="tab-btn" data-tab="symbol">Dấu 13 nét</button>
      </div><div id="nb-pane"></div>`;

      const pane = body.querySelector('#nb-pane');
      const draw = () => {
        body.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
        if (tab === 'notes') {
          pane.innerHTML = state.notes.length
            ? `<div class="note-list">${state.notes.map((n) => {
                const cert = n.certainty || 'confirmed';
                const certLabel = NOTE_CERTAINTY_LABELS[cert] || 'Đã xác nhận';
                return `<div class="note-item certainty-${cert}"><div class="note-tag">${n.tag}<span class="certainty-badge">${certLabel}</span></div><div>${n.text}</div></div>`;
              }).join('')}</div>`
            : '<p>Chưa có ghi chú nào.</p>';
        } else if (tab === 'testimony') {
          pane.innerHTML = state.testimonies.length
            ? `<div class="note-list">${state.testimonies.map((t) => `<div class="note-item ${t.isRevised ? 'revised' : ''}"><div class="note-tag">${t.speaker} ${t.isRevised ? '• Đã sửa lời khai' : ''}</div><div>${t.summary}</div></div>`).join('')}</div>`
            : '<p>Chưa có lời khai nào được ghi nhận.</p>';
        } else if (tab === 'timeline') {
          pane.innerHTML = `
            <p>Trạng thái: <strong>${state.flags.solved_timeline ? 'Đã xác nhận (6/6 mốc)' : 'Chưa hoàn thành — đang đối chiếu'}</strong></p>
            <div class="note-list">
              ${EP2_TIMELINE_SLOTS.map((slot) => {
                const pickedId = state.flags.solved_timeline ? slot.expected : state.timelineSlots?.[slot.time];
                const pickedCard = EP2_TIMELINE_CARDS.find((c) => c.id === pickedId);
                return `<div class="note-item ${state.flags.solved_timeline && slot.time === 'Sau 00:52 (2013)' ? 'certainty-unknown' : ''}">
                  <strong>${slot.time}</strong> — ${pickedCard ? pickedCard.label : '<em>Chưa ghép sự kiện</em>'}
                </div>`;
              }).join('')}
            </div>
            <div class="row-actions">
              <button id="ep2-nb-open-tl" class="btn btn-primary btn-sm" type="button">${state.flags.solved_timeline ? 'Xem lại Dòng thời gian' : 'Mở câu đố Dòng thời gian'}</button>
              ${canOpenEp2DeductionBoard(state) ? '<button id="ep2-nb-open-ded" class="btn btn-accent btn-sm" type="button">Mở Bảng suy luận</button>' : ''}
            </div>`;
          pane.querySelector('#ep2-nb-open-tl').addEventListener('click', openTimelineModal);
          pane.querySelector('#ep2-nb-open-ded')?.addEventListener('click', openDeductionModal);
        } else {
          pane.innerHTML = `<div class="puzzle-feedback">
            <div style="margin-bottom:0.5rem;">${renderTally13Svg(180)}</div>
            <p style="margin:0;">Tại Ga Bạch Liễu, dấu <strong>13 nét gạch</strong> xuất hiện ở ba chỗ gắn với khoảng trống: ảnh <strong>vé ghế 13</strong> (nhà hát), <strong>lề sổ hành khách</strong> cạnh dòng #13 bị xóa, và <strong>phiếu lưu / phiếu tần số FM 91.3</strong>. Hiện chưa đủ chứng cứ kết luận ý nghĩa cuối của ký hiệu này.</p>
          </div>`;
        }
      };

      body.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          tab = btn.dataset.tab;
          draw();
        });
      });
      host.mountInvestigatorCard?.(body, `Chương ${getEp2CurrentChapter(state)}/${EP2_CHAPTERS.length} • ${state.evidence.length}/${EP2_EVIDENCE.length} vật chứng`);
      draw();
    });
  }

  function openEvidenceModal() {
    const state = getState();
    host.openModal(`Danh sách vật chứng (${state.evidence.length}/${EP2_EVIDENCE.length})`, (body) => {
      const grid = document.createElement('div');
      grid.className = 'evidence-grid';

      EP2_EVIDENCE.forEach((item) => {
        const owned = state.evidence.includes(item.id);
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `evidence-card ${owned ? '' : 'locked'}`;
        card.disabled = !owned;
        card.innerHTML = `${renderEp2EvidenceSvg(item.id)}
          <strong>${item.num}. ${owned ? item.name : 'Chưa thu thập'}</strong>
          <small>${owned ? item.location : 'Tiếp tục khám phá ga để mở'}</small>`;
        if (owned) card.addEventListener('click', () => openEvidenceDetail(item));
        grid.appendChild(card);
      });
      body.appendChild(grid);
    });
  }

  function openEvidenceDetail(item) {
    host.openModal(item.name, (body) => {
      body.innerHTML = `
        <div style="max-width:300px;margin:0 auto 0.9rem;">${renderEp2EvidenceSvg(item.id)}</div>
        <p><strong>Nơi tìm thấy:</strong> ${item.location}</p>
        <p><strong>Nội dung:</strong> ${item.text}</p>
        <p class="puzzle-feedback ok"><strong>Ý nghĩa:</strong> ${item.proves}</p>
        <div class="row-actions">
          ${item.id === 'ev2_punch_register' || item.id === 'ev2_phuc_ticket_ref' ? '<button id="ev2-open-audit" class="btn btn-primary btn-sm" type="button">Đối chiếu vé ghế 13</button>' : ''}
          ${item.id === 'ev2_dead_radio' || item.id === 'ev2_radio_slip' ? '<button id="ev2-open-radio" class="btn btn-accent btn-sm" type="button">Mở máy dò tần số</button>' : ''}
          <button id="ev2-back" class="btn btn-sm" type="button">← Quay lại danh sách</button>
        </div>
      `;
      body.querySelector('#ev2-back').addEventListener('click', openEvidenceModal);
      body.querySelector('#ev2-open-audit')?.addEventListener('click', openTicketAuditModal);
      body.querySelector('#ev2-open-radio')?.addEventListener('click', openRadioModal);
    });
  }

  function openMapModal() {
    const state = getState();
    host.openModal('Bản đồ Ga Bạch Liễu', (body) => {
      const unlockedMap = Object.fromEntries(EP2_SCENE_ORDER.map((id) => [id, isEp2SceneUnlocked(state, id)]));
      body.innerHTML = `${renderEp2MapSvg(unlockedMap, state.scene, state.flags.found_radio_slip)}
        <p id="map-hint" class="map-hint">Chọn khu vực sáng đèn để di chuyển ngay. Không có khu vực nào bị khóa vĩnh viễn.</p>`;
      const hintEl = body.querySelector('#map-hint');
      body.querySelectorAll('.map-node').forEach((node) => {
        node.addEventListener('click', () => {
          const sceneId = node.dataset.scene;
          if (!isEp2SceneUnlocked(state, sceneId)) {
            hintEl.textContent = getEp2SceneLockHint(state, sceneId);
            return;
          }
          host.closeModal();
          if (sceneId === 'echo_car') enterEchoCar();
          else host.navigate(sceneId);
        });
      });
    });
  }

  function openHintModal() {
    const state = getState();
    const key = getEp2ActiveHintContext(state);
    const info = EP2_HINTS[key] || EP2_HINTS.chapter1;
    host.openModal(`Gợi ý — ${info.title}`, (body) => {
      const opened = Number(state.openedHints[key] || 0);
      body.innerHTML = `<p>Mỗi giai đoạn có 3 mức gợi ý tăng dần. Mở gợi ý không trừ điểm hay khóa tiến trình.</p>
        <div id="hint-list"></div>
        <div class="row-actions"><button id="hint-next" class="btn btn-accent" type="button">Mở gợi ý tiếp theo</button></div>`;
      const list = body.querySelector('#hint-list');
      const nextBtn = body.querySelector('#hint-next');

      const draw = (count) => {
        list.innerHTML = info.levels
          .slice(0, count)
          .map((line, i) => `<div class="hint-level-box"><strong>Mức ${i + 1}:</strong> ${line}</div>`)
          .join('');
        nextBtn.disabled = count >= 3;
        nextBtn.textContent = count >= 3 ? 'Đã mở đủ 3 mức gợi ý' : `Mở gợi ý mức ${count + 1}/3`;
      };

      if (opened === 0) {
        state.openedHints[key] = 1;
        host.saveGame(false);
      }
      draw(state.openedHints[key]);

      nextBtn.addEventListener('click', () => {
        state.openedHints[key] = Math.min(3, (state.openedHints[key] || 0) + 1);
        host.saveGame(false);
        draw(state.openedHints[key]);
      });
    });
  }

  return {
    id: 'ep2',
    introTag: EP2_INTRO_TAG,
    introText: EP2_INTRO_TEXT,
    introBtn: 'Bước xuống sân ga Bạch Liễu',
    defaultScene: 'station_platform',
    echoScene: 'echo_car',
    echoFallbackScene: 'station_platform',
    scenes: EP2_SCENES,
    sceneOrder: EP2_SCENE_ORDER,
    chapters: EP2_CHAPTERS,
    characters: EP2_CHARACTERS,
    totalEvidence: EP2_EVIDENCE.length,
    createInitialState: createEp2InitialState,
    serializeState: serializeEp2State,
    deserializeState: deserializeEp2State,
    getCurrentChapter: getEp2CurrentChapter,
    isSceneUnlocked: isEp2SceneUnlocked,
    getSceneLockHint: getEp2SceneLockHint,
    canSubmitFinalDeduction: canSubmitEp2FinalDeduction,
    canOpenDeductionBoard: canOpenEp2DeductionBoard,
    getDeductionBoardMissingSteps: getEp2DeductionBoardMissingSteps,
    getSceneImageSpec: getEp2SceneImageSpec,
    renderSceneSvg: renderEp2SceneSvg,
    renderLegacySceneSvg: renderEp2LegacySceneSvg,
    renderPortraitSvg: renderEp2PortraitSvg,
    getDialogueAnchor: getEp2DialogueAnchor,
    getHotspots,
    enterEchoScene: enterEchoCar,
    openNotebookModal,
    openEvidenceModal,
    openMapModal,
    openDeductionModal,
    openHintModal,
    renderEndingContent() {
      return {
        kicker: 'KẾT THÚC TẬP 2 • HỒ SƠ MỞ',
        title: 'Ga Bạch Liễu — Chuyến tàu đã dừng, câu hỏi vẫn phát sóng',
        dialogueHtml: EP2_DIALOGUES.ending_dialogue
          .map((line) => `<div class="note-item"><strong>${EP2_CHARACTERS[line.speaker].name}:</strong> ${line.text}</div>`)
          .join(''),
        artifactSvg: renderEp2EvidenceSvg('ev2_radio_slip'),
        artifactTitle: 'Phiếu hành khách • Mã tần số Đài Khuya',
        artifactDesc: 'Không ghi tên • Chuyến cuối ray số 2 • Dấu 13 nét gạch ở góc phiếu.',
        artifactHook: '“FM 91.3 • Kênh Đêm — hãy tìm phòng máy đã mất điện...”',
        artifactNote: 'Dấu <strong>13 nét gạch</strong> lặp lại cạnh mọi mục bị xóa/khoảng trống ở cả nhà hát lẫn ga nhưng chưa chốt ý nghĩa cuối. Chưa có chứng cứ xác nhận dòng #13 là Phúc hay Phúc còn sống. Hồ sơ tiếp theo mở tại <strong>Đài Khuya</strong>.',
        summaryItems: [
          '<strong>Linh (2026):</strong> Kéo cần cơ khí cột S-2 lúc 23:54 ba đêm liền để trì hoãn việc tháo dỡ ga — giải thích vụ tàu dừng ngoài lịch năm 2026; vẫn chịu trách nhiệm thao túng tín hiệu.',
          '<strong>Minh (2013):</strong> Xóa dòng #13, sửa tổng 13→12 và cất phiếu vào hộc gác ghi vì sợ kỷ luật — chịu trách nhiệm sửa hồ sơ; không rõ danh tính dòng #13.',
          '<strong>Tùng &amp; Vé ghế 13:</strong> Xác nhận vé của Phúc chưa từng qua kìm bấm BL-02. Chuyến tàu thật 00:52 chỉ thu 12 cuống vé; lúc 00:13 nghe tiếng phanh trên ray số 2 trống.',
          '<strong>Hiện tượng 00:13 &amp; Móc nối:</strong> Bảng báo toa sáng khi ngắt cầu dao; đài không pin bắt đúng sóng <strong>FM 91.3</strong> dẫn sang <strong>Đài Khuya (Tập 3)</strong>.',
        ],
        replayLabel: 'Chơi lại Tập 2',
        returnLabel: 'Quay lại sân ga',
        nextEpisode: 'ep3',
        nextLabel: 'Xem Tập 3 — Đài Khuya',
      };
    },
  };
}

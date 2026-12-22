// Tọa độ neo bóng thoại theo ảnh nền 16:9 cho Tập 2 — Ga Bạch Liễu.

export function getEp2DialogueAnchor(sceneId, speakerId) {
  switch (sceneId) {
    case 'station_platform':
      if (speakerId === 'linh') return { x: 19.1, y: 42.5, tail: 'bottom', biasX: 10 };
      if (speakerId === 'echo') return { x: 86, y: 40, tail: 'bottom', biasX: -12 };
      return { x: 64, y: 12, tail: 'none' };

    case 'waiting_room':
      if (speakerId === 'tung') return { x: 63.6, y: 33.2, tail: 'bottom', biasX: -4 };
      return { x: 34, y: 12, tail: 'none' };

    case 'station_office':
      if (speakerId === 'minh') return { x: 44.5, y: 28.8, tail: 'bottom', biasX: 4 };
      return { x: 36, y: 12, tail: 'none' };

    case 'signal_box':
      return { x: 50, y: 12, tail: 'none' };

    case 'echo_car':
      if (speakerId === 'echo' || speakerId === 'phuc') return { x: 70.2, y: 34, tail: 'bottom', biasX: -6 };
      if (speakerId === 'radio') return { x: 65.4, y: 49, tail: 'bottom', biasX: -4 };
      return { x: 70, y: 12, tail: 'none' };

    default:
      return { x: 50, y: 12, tail: 'none' };
  }
}

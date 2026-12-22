// Tọa độ neo bóng thoại và tính vị trí tooltip theo ảnh nền 16:9 (Nano Banana 3).

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export function getDialogueAnchor(sceneId, speakerId, state = {}) {
  const vanArrived = Boolean(state?.flags?.van_arrived);

  switch (sceneId) {
    case 'foyer':
      if (speakerId === 'khoa') return { x: 33.5, y: 30, tail: 'bottom', biasX: -6 };
      return { x: 74, y: 12, tail: 'none' };

    case 'office':
      if (speakerId === 'hoa') return { x: 55, y: 31, tail: 'bottom' };
      if (speakerId === 'van') {
        return vanArrived
          ? { x: 82, y: 25, tail: 'bottom', biasX: -8 }
          : { x: 68, y: 49, tail: 'bottom', biasX: 11 };
      }
      return { x: 36, y: 12, tail: 'none' };

    case 'auditorium':
      if (speakerId === 'echo') return { x: 50, y: 34, tail: 'bottom' };
      return { x: 50, y: 11, tail: 'none' };

    case 'room13':
      if (speakerId === 'echo' || speakerId === 'phuc') {
        return { x: 39.5, y: 50, tail: 'bottom', biasX: -10 };
      }
      return { x: 76, y: 12, tail: 'none' };

    case 'exterior':
      return { x: 50, y: 11, tail: 'none' };

    case 'backstage':
      return { x: 52, y: 11, tail: 'none' };

    case 'booth':
      return { x: 50, y: 12, tail: 'none' };

    case 'dressing':
      return { x: 26, y: 11, tail: 'none' };

    default:
      return { x: 50, y: 12, tail: 'none' };
  }
}

export function computeBubblePlacement({
  stageRect,
  viewportWidth,
  viewportHeight,
  bubbleWidth,
  bubbleHeight,
  hudBottom = 52,
  bottomReserved = 56,
  anchor,
}) {
  const minLeft = 10 - stageRect.left;
  const maxLeft = Math.max(minLeft, viewportWidth - 10 - stageRect.left - bubbleWidth);
  const minTop = hudBottom + 6 - stageRect.top;
  const maxTop = Math.max(minTop, viewportHeight - bottomReserved - stageRect.top - bubbleHeight);

  const ax = (stageRect.width * anchor.x) / 100;
  const ay = (stageRect.height * anchor.y) / 100;
  const biasPx = ((anchor.biasX || 0) * stageRect.width) / 100;

  if (anchor.tail === 'none') {
    return {
      left: clamp(ax - bubbleWidth / 2, minLeft, maxLeft),
      top: clamp(ay, minTop, maxTop),
      tail: 'none',
      tailPos: 0,
    };
  }

  const aboveTop = ay - bubbleHeight - 12;
  if (aboveTop >= minTop) {
    const left = clamp(ax + biasPx - bubbleWidth / 2, minLeft, maxLeft);
    return {
      left,
      top: aboveTop,
      tail: 'bottom',
      tailPos: clamp(ax - left, 18, Math.max(18, bubbleWidth - 18)),
    };
  }

  // Khi màn hình thấp khiến phía trên đầu chạm HUD, ưu tiên đặt cạnh đầu để không che mặt hoặc đồng hồ.
  const preferLeft = anchor.x >= 55;
  const sideTop = clamp(ay - bubbleHeight * 0.12, minTop, maxTop);
  const sideTailPos = clamp(ay + 12 - sideTop, 18, Math.max(18, bubbleHeight - 18));

  if (preferLeft) {
    const left = clamp(ax - bubbleWidth - 26, minLeft, maxLeft);
    if (left + bubbleWidth <= ax - 12) {
      return { left, top: sideTop, tail: 'right', tailPos: sideTailPos };
    }
  } else {
    const left = clamp(ax + 26, minLeft, maxLeft);
    if (left >= ax + 12) {
      return { left, top: sideTop, tail: 'left', tailPos: sideTailPos };
    }
  }

  const left = clamp(ax + biasPx - bubbleWidth / 2, minLeft, maxLeft);
  return {
    left,
    top: minTop,
    tail: 'bottom',
    tailPos: clamp(ax - left, 18, Math.max(18, bubbleWidth - 18)),
  };
}

export function getTooltipEdgeClasses(x, y) {
  const classes = [];
  if (y < 24) classes.push('tip-bottom');
  if (x < 22) classes.push('tip-left');
  else if (x > 78) classes.push('tip-right');
  return classes.join(' ');
}

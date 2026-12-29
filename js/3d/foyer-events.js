// 3 sự kiện kinh dị bám canon ở Sảnh (mỗi sự kiện 1 lần, cooldown tối thiểu 15s, không jumpscare, không Phúc).
import { CEILING_LAMP_SOUND_POS, KNOCK_SOURCE_POS, OFFICE_DOOR_SOUND_POS } from './audio-3d.js';
import { roomLocalToWorld, worldToRoomLocal } from './seamless-world.js';

export const EVENT_COOLDOWN_SEC = 15;

const BASE_DOOR_ANGLE = 0.06;
const CREAK_DOOR_ANGLE = 0.14;
const AMBIENT_MIN_INTENSITY = 0.16;
const LAMP_EMISSIVE_BASE = { r: 0.95, g: 0.78, b: 0.42 };

const smoothstep = (t) => t * t * (3 - 2 * t);

function dot3(a, b) {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function syncPropBounds(prop) {
  prop?.node?.computeWorldMatrix?.(true);
  prop?.collider?.computeWorldMatrix?.(true);
  prop?.collider?.refreshBoundingInfo?.(true);
}

export function createFoyerEvents({ foyer, player, audio, getSettings = () => ({}), initialFired = null }) {
  let activeEvent = null;
  let cooldownRemaining = 0;
  let elapsedActiveSec = 0;
  let knockTimer = 4.5;

  const fired = {
    ceilingOutage: Boolean(initialFired?.ceilingOutage),
    officeDoorCreak: Boolean(initialFired?.officeDoorCreak),
    propShift: Boolean(initialFired?.propShift),
  };

  let propSeenSec = 0;
  let hasSeenProp = false;
  let propLookAwaySec = 0;

  const applyLampFactor = (factor) => {
    const k = Math.max(0, Math.min(1, factor));
    if (typeof foyer?.setLampFactor === 'function') {
      foyer.setLampFactor(k);
      return;
    }
    const lights = foyer?.lights;
    if (!lights) return;
    if (lights.ceilingLight) {
      lights.ceilingLight.intensity = lights.ceilingBaseIntensity * k;
    }
    if (lights.clockLight) {
      lights.clockLight.intensity = lights.clockBaseIntensity * k;
    }
    if (lights.ambient) {
      lights.ambient.intensity =
        AMBIENT_MIN_INTENSITY + (lights.ambientBaseIntensity - AMBIENT_MIN_INTENSITY) * k;
    }
    if (lights.lampBulbMat?.emissiveColor) {
      lights.lampBulbMat.emissiveColor.set(
        LAMP_EMISSIVE_BASE.r * k,
        LAMP_EMISSIVE_BASE.g * k,
        LAMP_EMISSIVE_BASE.b * k
      );
    }
  };

  const reset = () => {
    activeEvent = null;
    cooldownRemaining = 0;
    elapsedActiveSec = 0;
    knockTimer = 4.5;
    fired.ceilingOutage = false;
    fired.officeDoorCreak = false;
    fired.propShift = false;
    propSeenSec = 0;
    hasSeenProp = false;
    propLookAwaySec = 0;

    applyLampFactor(1);
    if (!foyer?.officeDoor?.isOpen?.()) {
      foyer?.officeDoor?.setAjarAngle?.(BASE_DOOR_ANGLE);
    }
    if (foyer?.movableProp?.node) {
      const { basePos, baseRotY } = foyer.movableProp;
      foyer.movableProp.node.position.set(basePos.x, basePos.y, basePos.z);
      foyer.movableProp.node.rotation.y = baseRotY;
      syncPropBounds(foyer.movableProp);
    }
  };

  const stepActiveEvent = (dt) => {
    activeEvent.t += dt;

    if (activeEvent.name === 'ceilingOutage') {
      const { fadeDown, hold, fadeUp, total } = activeEvent;
      if (!activeEvent.echoPlayed && activeEvent.t >= 1.1) {
        activeEvent.echoPlayed = true;
        audio?.playEcho0013?.();
      }

      let factor = 1;
      if (activeEvent.t < fadeDown) {
        factor = 1 - activeEvent.t / fadeDown;
      } else if (activeEvent.t < fadeDown + hold) {
        factor = 0;
      } else if (activeEvent.t < total) {
        if (!activeEvent.relayOnPlayed) {
          activeEvent.relayOnPlayed = true;
          audio?.playLampRelay?.(true, roomLocalToWorld(foyer, CEILING_LAMP_SOUND_POS));
        }
        factor = (activeEvent.t - (fadeDown + hold)) / fadeUp;
      } else {
        applyLampFactor(1);
        activeEvent = null;
        cooldownRemaining = EVENT_COOLDOWN_SEC;
        return;
      }
      applyLampFactor(factor);
      return;
    }

    if (activeEvent.name === 'officeDoorCreak') {
      if (foyer?.officeDoor?.isOpen?.()) {
        activeEvent = null;
        cooldownRemaining = EVENT_COOLDOWN_SEC;
        return;
      }
      const progress = Math.min(1, activeEvent.t / activeEvent.duration);
      const eased = smoothstep(progress);
      foyer?.officeDoor?.setAjarAngle?.(
        BASE_DOOR_ANGLE + (CREAK_DOOR_ANGLE - BASE_DOOR_ANGLE) * eased
      );
      if (progress >= 1) {
        activeEvent = null;
        cooldownRemaining = EVENT_COOLDOWN_SEC;
      }
    }
  };

  const trackPropSight = (dt, orientation, localPos) => {
    const prop = foyer?.movableProp;
    if (!prop || fired.propShift) return;

    const dx = prop.basePos.x - localPos.x;
    const dy = prop.lookHeight - localPos.y;
    const dz = prop.basePos.z - localPos.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist <= 0.001) return;

    const toChair = { x: dx / dist, y: dy / dist, z: dz / dist };
    const dot = dot3(orientation.forward, toChair);

    if (!hasSeenProp) {
      if (dist <= 6.5 && dot >= 0.72) {
        propSeenSec += dt;
        if (propSeenSec >= 0.35) hasSeenProp = true;
      }
      return;
    }

    // Góc lệch > ~98° nằm hoàn toàn ngoài FOV (kể cả khi đặt FOV 75°)
    if (dot <= -0.15) {
      propLookAwaySec += dt;
    } else {
      propLookAwaySec = 0;
    }
  };

  const update = (dt, { isActive, orientation } = {}) => {
    if (!isActive || !orientation) return;
    const stepDt = Math.max(0, Math.min(dt, 0.1));
    elapsedActiveSec += stepDt;
    const localPos = worldToRoomLocal(foyer, orientation.position);

    trackPropSight(stepDt, orientation, localPos);

    if (activeEvent) {
      stepActiveEvent(stepDt);
      return;
    }

    cooldownRemaining = Math.max(0, cooldownRemaining - stepDt);

    knockTimer -= stepDt;
    if (knockTimer <= 0) {
      audio?.playThreeKnocks?.(roomLocalToWorld(foyer, KNOCK_SOURCE_POS));
      knockTimer = 26;
    }

    if (cooldownRemaining > 0) return;

    // Sự kiện (c): đạo cụ phụ (ghế gỗ chờ) đổi vị trí nhẹ khi người chơi đã nhìn rồi quay lưng > 1.5s
    if (!fired.propShift && hasSeenProp && propLookAwaySec >= 1.5) {
      const prop = foyer?.movableProp;
      const shiftDist = prop?.shiftedPos
        ? Math.hypot(prop.shiftedPos.x - localPos.x, prop.shiftedPos.z - localPos.z)
        : Infinity;
      if (shiftDist >= 0.75) {
        fired.propShift = true;
        cooldownRemaining = EVENT_COOLDOWN_SEC;
        if (prop?.node) {
          prop.node.position.set(prop.shiftedPos.x, prop.shiftedPos.y, prop.shiftedPos.z);
          prop.node.rotation.y = prop.shiftedRotY;
          syncPropBounds(prop);
        }
        return;
      }
    }

    // Sự kiện (a): đèn trần tắt tạm thời ~3s rồi bật lại (fade êm khi bật reducedFlash)
    if (!fired.ceilingOutage && elapsedActiveSec >= 6.0 && localPos.z >= 3.2) {
      fired.ceilingOutage = true;
      const reducedFlash = Boolean(getSettings()?.reducedFlash);
      const fadeDown = reducedFlash ? 0.45 : 0.16;
      const hold = reducedFlash ? 2.3 : 2.85;
      const fadeUp = reducedFlash ? 0.55 : 0.3;
      activeEvent = {
        name: 'ceilingOutage',
        t: 0,
        fadeDown,
        hold,
        fadeUp,
        total: fadeDown + hold + fadeUp,
        echoPlayed: false,
        relayOnPlayed: false,
      };
      audio?.playLampRelay?.(false, roomLocalToWorld(foyer, CEILING_LAMP_SOUND_POS));
      return;
    }

    // Sự kiện (b): cửa Văn phòng kẽo kẹt hé thêm chút (chỉ khi cửa đang đóng)
    const lookingTowardOffice = orientation.flatForward.z > 0.1 || orientation.flatForward.x > 0.2;
    if (
      !fired.officeDoorCreak &&
      !foyer?.officeDoor?.isOpen?.() &&
      localPos.x >= 1.2 &&
      localPos.z >= 3.2 &&
      lookingTowardOffice
    ) {
      fired.officeDoorCreak = true;
      activeEvent = { name: 'officeDoorCreak', t: 0, duration: 1.35 };
      audio?.playDoorCreak?.(roomLocalToWorld(foyer, OFFICE_DOOR_SOUND_POS));
      player?.triggerShake?.(0.0025, 0.25);
    }
  };

  const getState = () => ({
    fired: { ...fired },
    activeEvent: activeEvent ? activeEvent.name : null,
    cooldownRemaining,
    elapsedActiveSec,
    hasSeenProp,
    propLookAwaySec,
  });

  return { update, reset, getState };
}

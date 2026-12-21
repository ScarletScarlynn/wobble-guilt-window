export const MAX_WOBBLE = 2;
export const NUDGE_WOBBLE_INCREMENT = 0.75;
export const NUDGE_FORCE = 2.4;

export function nudge(state, direction = {}) {
  const { x = 0, y = 0 } = normalizeDirection(direction);
  const length = Math.hypot(x, y);
  if (length === 0) return state;

  if (typeof state.vx !== 'number') state.vx = 0;
  if (typeof state.vy !== 'number') state.vy = 0;
  if (typeof state.wobble !== 'number') state.wobble = 0;

  const force = NUDGE_FORCE;
  state.vx += (x / length) * force;
  state.vy += (y / length) * force;
  state.wobble = Math.min(MAX_WOBBLE, state.wobble + NUDGE_WOBBLE_INCREMENT);
  return state;
}

function normalizeDirection(direction) {
  if (Array.isArray(direction)) {
    return { x: direction[0] ?? 0, y: direction[1] ?? 0 };
  }
  if (typeof direction === 'object' && direction !== null) {
    return {
      x: Number(direction.x ?? direction.dx ?? 0),
      y: Number(direction.y ?? direction.dy ?? 0),
    };
  }
  return { x: 0, y: 0 };
}

export function guiltFromWobble(state) {
  const wobble = Number(state?.wobble ?? 0);
  const clamped = Math.max(0, Math.min(MAX_WOBBLE, wobble));
  return clamped / MAX_WOBBLE;
}

export function isGuilty(state) {
  return (state?.wobble ?? 0) >= MAX_WOBBLE - 1e-6;
}

export function reset(state = {}) {
  state.wobble = 0;
  state.vx = 0;
  state.vy = 0;
  state.squash = 0;
  state.time = 0;
  if (typeof state.cx !== 'number') state.cx = 0;
  if (typeof state.cy !== 'number') state.cy = 0;
  return state;
}

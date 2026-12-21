import { nudge as wobbleNudge, guiltFromWobble, reset } from './wobble.js';
import { playNudgeBlip, playGuiltSting, endRoundMessage } from './sound.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');

let width = 0;
let height = 0;

const state = {
  cx: 0,
  cy: 0,
  vx: 0,
  vy: 0,
  wobble: 0,
  squash: 0,
  time: 0,
  guilt: 0,
  roundOver: false,
  stingPlayed: false,
};

let lastPointer = null;

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  if (state.cx === 0 && state.cy === 0) {
    state.cx = width * 0.5;
    state.cy = height * 0.5;
  }
}

function nudge(dx, dy) {
  if (state.roundOver) return;
  wobbleNudge(state, { x: dx, y: dy });
  playNudgeBlip();
}

function pointerDown(event) {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  lastPointer = { x, y };
  nudge(state.cx - x, state.cy - y);
}

function pointerMove(event) {
  if (!lastPointer) return;
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const dx = x - lastPointer.x;
  const dy = y - lastPointer.y;
  if (Math.hypot(dx, dy) > 1) {
    nudge(dx, dy);
  }
  lastPointer = { x, y };
}

function pointerEnd() {
  lastPointer = null;
}

canvas.addEventListener('pointerdown', pointerDown);
canvas.addEventListener('pointermove', pointerMove);
window.addEventListener('pointerup', pointerEnd);
window.addEventListener('pointercancel', pointerEnd);

function keyDown(event) {
  const steps = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  const step = steps[event.key];
  if (!step) return;
  event.preventDefault();
  const [dx, dy] = step;
  nudge(dx, dy);
}

window.addEventListener('keydown', keyDown);
window.addEventListener('resize', resize);

document.getElementById('resetButton').addEventListener('click', resetRound);

resize();

let lastTime = performance.now();

function resetRound() {
  reset(state);
  state.guilt = 0;
  state.roundOver = false;
  state.stingPlayed = false;
  state.cx = width * 0.5;
  state.cy = height * 0.5;
  lastPointer = null;

  const message = document.getElementById('end-message');
  if (message) {
    message.style.opacity = '0';
    if (message._hideTimeout) {
      clearTimeout(message._hideTimeout);
      message._hideTimeout = null;
    }
  }
}

function update(dt) {
  state.time += dt;

  const damping = Math.pow(0.96, dt * 60);
  state.vx *= damping;
  state.vy *= damping;
  state.wobble *= Math.pow(0.93, dt * 60);

  if (!state.roundOver) {
    state.guilt = guiltFromWobble(state);
    if (!state.stingPlayed && state.guilt >= 0.7) {
      playGuiltSting();
      state.stingPlayed = true;
    }
    if (state.guilt >= 1 || state.time >= 20) {
      endRoundMessage();
      state.roundOver = true;
    }
  }

  state.cx += state.vx * dt * 60;
  state.cy += state.vy * dt * 60;

  const radius = 45 + state.wobble * 12;
  const margin = radius;
  if (state.cx < margin) {
    state.cx = margin;
    state.vx = Math.abs(state.vx) * 0.55;
  } else if (state.cx > width - margin) {
    state.cx = width - margin;
    state.vx = -Math.abs(state.vx) * 0.55;
  }
  if (state.cy < margin) {
    state.cy = margin;
    state.vy = Math.abs(state.vy) * 0.55;
  } else if (state.cy > height - margin) {
    state.cy = height - margin;
    state.vy = -Math.abs(state.vy) * 0.55;
  }

  state.squash = Math.sin(state.time * 4) * 0.04 + Math.sin(state.time * 9) * state.wobble * 0.12;
}

function draw() {
  ctx.clearRect(0, 0, width, height);

  const guilt = state.guilt;

  const baseRadius = 48 + state.wobble * 6;
  const stretch = 1 + state.squash;
  const squashFactor = 1 / stretch;
  const radiusX = baseRadius * stretch;
  const radiusY = baseRadius * squashFactor;

  const speed = Math.hypot(state.vx, state.vy);
  const lookX = speed > 0.1 ? state.vx / speed : 0;
  const lookY = speed > 0.1 ? state.vy / speed : 0;

  ctx.save();
  ctx.translate(state.cx, state.cy);

  ctx.beginPath();
  ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ff9f68';
  ctx.strokeStyle = '#7a3b2b';
  ctx.lineWidth = 3;
  ctx.fill();
  ctx.stroke();

  const eyeOffsetX = radiusX * 0.28;
  const eyeOffsetY = -radiusY * 0.15;
  const eyeRadius = 6 + state.wobble * 2 + (guilt > 0.7 ? 2 : 0);
  const pupilOffset = guilt > 0.4 && guilt <= 0.7 ? 2.5 : 0;

  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * eyeOffsetX + lookX * 4, eyeOffsetY + lookY * 3, eyeRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#3b231b';
    ctx.fill();

    if (guilt > 0.4) {
      ctx.beginPath();
      ctx.moveTo(side * eyeOffsetX - eyeRadius, eyeOffsetY - eyeRadius * 0.5);
      ctx.lineTo(side * eyeOffsetX + eyeRadius, eyeOffsetY - eyeRadius * 0.5);
      ctx.strokeStyle = '#3b231b';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (pupilOffset > 0) {
      ctx.beginPath();
      ctx.arc(side * eyeOffsetX + lookX * 4 + pupilOffset * side, eyeOffsetY + lookY * 3, eyeRadius * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
    }
  }

  if (guilt < 0.4) {
    ctx.beginPath();
    ctx.arc(0, radiusY * 0.3, radiusX * 0.18, 0, Math.PI);
    ctx.strokeStyle = '#3b231b';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (guilt < 0.7) {
    ctx.beginPath();
    ctx.moveTo(-radiusX * 0.12, radiusY * 0.32);
    ctx.lineTo(0, radiusY * 0.24);
    ctx.lineTo(radiusX * 0.12, radiusY * 0.32);
    ctx.strokeStyle = '#3b231b';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-radiusX * 0.18, radiusY * 0.30);
    ctx.lineTo(-radiusX * 0.06, radiusY * 0.18);
    ctx.lineTo(radiusX * 0.06, radiusY * 0.30);
    ctx.lineTo(radiusX * 0.18, radiusY * 0.18);
    ctx.strokeStyle = '#3b231b';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.restore();

  const gaugeWidth = Math.min(200, width * 0.5);
  const gaugeHeight = 8;
  const gaugeX = (width - gaugeWidth) / 2;
  const gaugeY = height - 30;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.fillRect(gaugeX, gaugeY, gaugeWidth, gaugeHeight);
  ctx.fillStyle = '#ff4d4d';
  ctx.fillRect(gaugeX, gaugeY, gaugeWidth * guilt, gaugeHeight);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(gaugeX, gaugeY, gaugeWidth, gaugeHeight);
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

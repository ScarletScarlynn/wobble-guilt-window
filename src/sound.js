let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function tone({ frequency = 220, duration = 0.08, type = 'sine', volume = 0.04, when = 0 }) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ctx.currentTime + when);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + when + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + when);
  osc.stop(ctx.currentTime + when + duration + 0.05);
}

export function playNudgeBlip() {
  tone({ frequency: 180 + Math.random() * 120, duration: 0.07, type: 'sine', volume: 0.035 });
}

export function playGuiltSting() {
  tone({ frequency: 330, duration: 0.12, type: 'square', volume: 0.05 });
  tone({ frequency: 440, duration: 0.16, type: 'square', volume: 0.05, when: 0.12 });
}

export function endRoundMessage() {
  let el = document.getElementById('end-message');
  if (!el) {
    el = document.createElement('div');
    el.id = 'end-message';
    el.style.position = 'fixed';
    el.style.bottom = '24px';
    el.style.left = '50%';
    el.style.transform = 'translateX(-50%)';
    el.style.background = '#1a1a2e';
    el.style.color = '#ff9f68';
    el.style.padding = '10px 18px';
    el.style.borderRadius = '999px';
    el.style.font = '600 16px system-ui, sans-serif';
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    el.style.pointerEvents = 'none';
    document.body.appendChild(el);
  }
  el.textContent = 'The wobble knows.';
  el.style.opacity = '1';
  clearTimeout(el._hideTimeout);
  el._hideTimeout = setTimeout(() => {
    el.style.opacity = '0';
  }, 2600);
}

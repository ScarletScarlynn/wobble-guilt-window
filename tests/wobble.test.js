import test from 'node:test';
import assert from 'node:assert/strict';
import {
  nudge,
  guiltFromWobble,
  isGuilty,
  reset,
  MAX_WOBBLE,
} from '../src/wobble.js';

test('nudge increases wobble and clamps at MAX_WOBBLE', () => {
  const state = { cx: 10, cy: 20, vx: 0, vy: 0, wobble: 0 };
  nudge(state, { x: 1, y: 0 });
  assert.ok(state.wobble > 0);
  assert.ok(state.wobble <= MAX_WOBBLE);

  for (let i = 0; i < 10; i += 1) {
    nudge(state, { x: 0, y: 1 });
  }
  assert.equal(state.wobble, MAX_WOBBLE);
});

test('nudge with zero direction does not change state', () => {
  const state = { cx: 5, cy: 5, vx: 0, vy: 0, wobble: 0 };
  const before = { ...state };
  nudge(state, { x: 0, y: 0 });
  assert.deepEqual(state, before);
});

test('nudge updates velocity in the normalized direction', () => {
  const state = { cx: 0, cy: 0, vx: 0, vy: 0, wobble: 0 };
  nudge(state, { x: 3, y: 4 });
  const speed = Math.hypot(state.vx, state.vy);
  assert.ok(Math.abs(speed - 2.4) < 1e-9);
  assert.ok(Math.abs(state.vx / speed - 3 / 5) < 1e-9);
  assert.ok(Math.abs(state.vy / speed - 4 / 5) < 1e-9);
});

test('guiltFromWobble maps wobble to 0..1 and clamps edges', () => {
  assert.equal(guiltFromWobble({ wobble: 0 }), 0);
  assert.equal(guiltFromWobble({ wobble: MAX_WOBBLE }), 1);
  assert.equal(guiltFromWobble({ wobble: MAX_WOBBLE / 2 }), 0.5);
  assert.equal(guiltFromWobble({ wobble: -1 }), 0);
  assert.equal(guiltFromWobble({ wobble: MAX_WOBBLE + 1 }), 1);
  assert.equal(guiltFromWobble({}), 0);
});

test('isGuilty returns false below max and true at or above max', () => {
  assert.equal(isGuilty({ wobble: 0 }), false);
  assert.equal(isGuilty({ wobble: MAX_WOBBLE - 0.1 }), false);
  assert.equal(isGuilty({ wobble: MAX_WOBBLE }), true);
  assert.equal(isGuilty({ wobble: MAX_WOBBLE + 0.1 }), true);
});

test('reset clears round state and preserves position', () => {
  const state = {
    cx: 42,
    cy: 84,
    vx: 3,
    vy: -2,
    wobble: 1.5,
    squash: 0.2,
    time: 999,
  };
  const returned = reset(state);
  assert.equal(returned, state);
  assert.equal(state.wobble, 0);
  assert.equal(state.vx, 0);
  assert.equal(state.vy, 0);
  assert.equal(state.squash, 0);
  assert.equal(state.time, 0);
  assert.equal(state.cx, 42);
  assert.equal(state.cy, 84);
});

test('nudge supports array direction and missing fields', () => {
  const state = {};
  nudge(state, [1, 0]);
  assert.equal(state.wobble, 0.75);
  assert.ok(state.vx > 0);
  assert.equal(state.vy, 0);
});

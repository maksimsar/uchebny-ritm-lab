import test from 'node:test';
import assert from 'node:assert/strict';
import { adventDays, openAdventDay, readAdventState } from '../app/advent.mjs';

const now = new Date('2026-12-15T12:00:00+03:00');

test('ADV-01: открытые дни принадлежат конкретному ребёнку', () => {
  const state = readAdventState(null);
  openAdventDay(state, 'anya', 1, now);
  assert.deepEqual(adventDays(state, 'misha', now), []);
  assert.deepEqual(adventDays(state, 'anya', now), [1]);
});

test('ADV-02: завтра открыть нельзя', () => {
  const state = readAdventState(null);
  assert.equal(openAdventDay(state, 'anya', 16, now), false);
  assert.deepEqual(adventDays(state, 'anya', now), []);
  assert.equal(openAdventDay(state, 'anya', 15, now), true);
  assert.equal(openAdventDay(state, 'anya', 1, new Date('2026-11-30T12:00:00+03:00')), false);
});

test('ADV-03: повторное открытие дня не меняет счётчик', () => {
  const state = readAdventState(null);
  openAdventDay(state, 'anya', 1, now);
  openAdventDay(state, 'anya', 1, now);
  assert.deepEqual(adventDays(state, 'anya', now), [1]);
});

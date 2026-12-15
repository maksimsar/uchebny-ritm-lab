import test from 'node:test';
import assert from 'node:assert/strict';
import { yearReport } from '../app/year.mjs';

test('YEAR-01: первые минуты января в Москве входят в новый год', () => {
  const events = [
    { at: '2025-12-31T21:15:00Z', childId: 'anya', status: 'done', subject: 'Чтение', score: 93 },
  ];
  assert.equal(yearReport(events, 'anya', 2026).completed, 1);
});

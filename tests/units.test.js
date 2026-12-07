// Unit tests for pure helpers: availability coverage (SDD FR09.5 / FR12.5), overlap, password rules, dates.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { covered, overlaps } from '../src/modules/requests/scheduling.js';
import { passwordProblem } from '../src/lib/passwords.js';
import { normDateTime, addMinutes, eventStatus } from '../src/lib/time.js';

test('overlap rule: Start A < End B and End A > Start B', () => {
  assert.equal(overlaps('2030-01-01 10:00:00', '2030-01-01 12:00:00', '2030-01-01 11:00:00', '2030-01-01 13:00:00'), true);
  assert.equal(overlaps('2030-01-01 10:00:00', '2030-01-01 12:00:00', '2030-01-01 12:00:00', '2030-01-01 13:00:00'), false); // touching is not overlapping
});

test('coverage: one period or consecutive periods without gaps', () => {
  const P = (s, e) => ({ start: '2030-01-01 ' + s + ':00', end: '2030-01-01 ' + e + ':00' });
  assert.equal(covered([P('08', '12')], '2030-01-01 09:00:00', '2030-01-01 11:00:00'), true);
  assert.equal(covered([P('08', '10'), P('10', '12')], '2030-01-01 09:00:00', '2030-01-01 11:00:00'), true);
  assert.equal(covered([P('08', '10'), P('10:30', '12')], '2030-01-01 09:00:00', '2030-01-01 11:00:00'), false); // gap
  assert.equal(covered([], '2030-01-01 09:00:00', '2030-01-01 11:00:00'), false);
});

test('password rules (FR01)', () => {
  assert.equal(passwordProblem('', '').code, 'v_required');
  assert.equal(passwordProblem('a'.repeat(65), 'a'.repeat(65)).code, 'v_pw_len');
  assert.equal(passwordProblem('Camel&Dunes2026', 'Camel&Dunes2026'), null);
});

test('date helpers', () => {
  assert.equal(normDateTime('2030-01-01T09:30'), '2030-01-01 09:30:00');
  assert.equal(normDateTime('2030-02-30 09:30'), null);
  assert.equal(addMinutes('2030-01-01 23:30:00', 60), '2030-01-02 00:30:00');
  assert.equal(eventStatus('2000-01-01', '2000-01-02'), 'ended');
  assert.equal(eventStatus('2999-01-01', '2999-01-02'), 'upcoming');
});

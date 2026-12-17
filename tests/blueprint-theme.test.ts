import { test } from 'node:test';
import assert from 'node:assert/strict';
import { modes, parseMode, resolveTheme } from '../src/features/blueprint-theme/logic';
import { en, ar } from '../src/features/blueprint-theme/strings';

test('a missing, unknown or tampered stored value means "follow the device"', () => {
  assert.equal(parseMode(null), 'system');
  assert.equal(parseMode(''), 'system');
  assert.equal(parseMode('DARK'), 'system');
  assert.equal(parseMode('blue'), 'system');
  assert.equal(parseMode('__proto__'), 'system');
  assert.equal(parseMode('{"mode":"dark"}'), 'system');
});

test('only an explicit light or dark choice is kept', () => {
  assert.equal(parseMode('light'), 'light');
  assert.equal(parseMode('dark'), 'dark');
  assert.equal(parseMode('system'), 'system');
});

test('follow-device mode tracks the device, explicit choices ignore it', () => {
  assert.equal(resolveTheme('system', true), 'dark');
  assert.equal(resolveTheme('system', false), 'light');
  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme('dark', false), 'dark');
});

test('the switch offers exactly three choices', () => {
  assert.deepEqual([...modes], ['system', 'light', 'dark']);
});

test('English and Arabic strings have the same keys', () => {
  const keys = (v: unknown, at = ''): string[] =>
    v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => keys(x, `${at}.${k}`)) : [at];
  assert.deepEqual(keys(ar).sort(), keys(en).sort());
  for (const m of modes) assert.ok(en.modes[m] && ar.modes[m], m);
});

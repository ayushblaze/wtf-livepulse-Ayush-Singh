import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSpeed, shouldCheckout } from '../../src/services/simulatorRules.js';

test('normalizes simulator speed to valid values', () => {
  assert.equal(normalizeSpeed(1), 1);
  assert.equal(normalizeSpeed(5), 5);
  assert.equal(normalizeSpeed(10), 10);
  assert.equal(normalizeSpeed(3), 1);
});

test('checkout only happens when there is an open session', () => {
  assert.equal(shouldCheckout(0), false);
  assert.equal(shouldCheckout(2), true);
});

test('normalizes non-numeric speed safely to default', () => {
  assert.equal(normalizeSpeed(undefined), 1);
  assert.equal(normalizeSpeed(null), 1);
  assert.equal(normalizeSpeed('5'), 5);
});

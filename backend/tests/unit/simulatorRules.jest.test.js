import { normalizeSpeed, shouldCheckout } from '../../src/services/simulatorRules.js';

describe('simulator rules', () => {
  test('normalizes simulator speed to allowed values', () => {
    expect(normalizeSpeed(1)).toBe(1);
    expect(normalizeSpeed(5)).toBe(5);
    expect(normalizeSpeed(10)).toBe(10);
    expect(normalizeSpeed(3)).toBe(1);
    expect(normalizeSpeed('5')).toBe(5);
  });

  test('checkout only happens when sessions exist', () => {
    expect(shouldCheckout(0)).toBe(false);
    expect(shouldCheckout(2)).toBe(true);
  });
});

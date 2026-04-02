const VALID_SPEEDS = new Set([1, 5, 10]);

export function normalizeSpeed(speed) {
  const parsed = Number(speed);
  return VALID_SPEEDS.has(parsed) ? parsed : 1;
}

export function shouldCheckout(sessionCount) {
  return sessionCount > 0;
}
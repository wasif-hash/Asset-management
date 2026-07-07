import { describe, it, expect } from 'vitest';
import { assertValidTransition } from '../src/modules/asset/assetLifecycle.service';
import { ASSET_STATUS } from '../src/core/config/constants';

describe('assertValidTransition', () => {
  it('allows AVAILABLE -> ASSIGNED, IN_MAINTENANCE, RETIRED', () => {
    expect(() => assertValidTransition(ASSET_STATUS.AVAILABLE, ASSET_STATUS.ASSIGNED)).not.toThrow();
    expect(() =>
      assertValidTransition(ASSET_STATUS.AVAILABLE, ASSET_STATUS.IN_MAINTENANCE)
    ).not.toThrow();
    expect(() => assertValidTransition(ASSET_STATUS.AVAILABLE, ASSET_STATUS.RETIRED)).not.toThrow();
  });

  it('allows ASSIGNED -> AVAILABLE, IN_MAINTENANCE, RETIRED', () => {
    expect(() => assertValidTransition(ASSET_STATUS.ASSIGNED, ASSET_STATUS.AVAILABLE)).not.toThrow();
    expect(() =>
      assertValidTransition(ASSET_STATUS.ASSIGNED, ASSET_STATUS.IN_MAINTENANCE)
    ).not.toThrow();
    expect(() => assertValidTransition(ASSET_STATUS.ASSIGNED, ASSET_STATUS.RETIRED)).not.toThrow();
  });

  it('allows IN_MAINTENANCE -> AVAILABLE, RETIRED only', () => {
    expect(() =>
      assertValidTransition(ASSET_STATUS.IN_MAINTENANCE, ASSET_STATUS.AVAILABLE)
    ).not.toThrow();
    expect(() =>
      assertValidTransition(ASSET_STATUS.IN_MAINTENANCE, ASSET_STATUS.RETIRED)
    ).not.toThrow();
    expect(() =>
      assertValidTransition(ASSET_STATUS.IN_MAINTENANCE, ASSET_STATUS.ASSIGNED)
    ).toThrow();
  });

  it('treats RETIRED as terminal', () => {
    expect(() => assertValidTransition(ASSET_STATUS.RETIRED, ASSET_STATUS.AVAILABLE)).toThrow();
    expect(() => assertValidTransition(ASSET_STATUS.RETIRED, ASSET_STATUS.ASSIGNED)).toThrow();
  });

  it('allows a no-op transition to the same status', () => {
    expect(() => assertValidTransition(ASSET_STATUS.AVAILABLE, ASSET_STATUS.AVAILABLE)).not.toThrow();
    expect(() => assertValidTransition(ASSET_STATUS.RETIRED, ASSET_STATUS.RETIRED)).not.toThrow();
  });
});

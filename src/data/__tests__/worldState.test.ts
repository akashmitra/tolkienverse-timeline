import { describe, expect, it } from 'vitest';
import { computeCataclysmFactors } from '../worldState';

describe('World-State Cataclysm Curve', () => {
  it('starts fully unmarred at timeline origin', () => {
    const factors = computeCataclysmFactors(0, 'dynamic');
    expect(factors).toEqual({
      lampsShattered: 0,
      treesDarkened: 0,
      beleriandSunk: 0,
      numenorSubmerged: 0,
      baradDurFallen: 0,
    });
  });

  it('activates each cataclysm monotonically in chronological order', () => {
    const afterLamps = computeCataclysmFactors(0.21, 'dynamic');
    expect(afterLamps.lampsShattered).toBe(1);
    expect(afterLamps.treesDarkened).toBe(0);

    const afterTrees = computeCataclysmFactors(0.34, 'dynamic');
    expect(afterTrees.treesDarkened).toBe(1);
    expect(afterTrees.beleriandSunk).toBe(0);

    const afterWrath = computeCataclysmFactors(0.57, 'dynamic');
    expect(afterWrath.beleriandSunk).toBe(1);
    expect(afterWrath.numenorSubmerged).toBe(0);

    const afterDownfall = computeCataclysmFactors(0.7, 'dynamic');
    expect(afterDownfall.numenorSubmerged).toBe(1);
    expect(afterDownfall.baradDurFallen).toBe(0);

    const endOfAge = computeCataclysmFactors(0.95, 'dynamic');
    expect(endOfAge.baradDurFallen).toBe(1);
  });

  it('forces all cataclysms to 0 in golden-age mode', () => {
    const factors = computeCataclysmFactors(0.98, 'golden-age');
    expect(factors).toEqual({
      lampsShattered: 0,
      treesDarkened: 0,
      beleriandSunk: 0,
      numenorSubmerged: 0,
      baradDurFallen: 0,
    });
  });
});

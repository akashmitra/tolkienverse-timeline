export type WorldStateMode = 'dynamic' | 'golden-age';

export interface CataclysmFactors {
  lampsShattered: number;
  treesDarkened: number;
  beleriandSunk: number;
  numenorSubmerged: number;
  baradDurFallen: number;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export const CATACLYSM_THRESHOLDS = {
  lampsShattered: [0.184, 0.2],
  treesDarkened: [0.31, 0.328],
  beleriandSunk: [0.54, 0.562],
  numenorSubmerged: [0.67, 0.692],
  baradDurFallen: [0.896, 0.916],
} as const;

export function computeCataclysmFactors(
  progress: number,
  mode: WorldStateMode,
): CataclysmFactors {
  if (mode === 'golden-age') {
    return {
      lampsShattered: 0,
      treesDarkened: 0,
      beleriandSunk: 0,
      numenorSubmerged: 0,
      baradDurFallen: 0,
    };
  }

  return {
    lampsShattered: smoothstep(
      CATACLYSM_THRESHOLDS.lampsShattered[0],
      CATACLYSM_THRESHOLDS.lampsShattered[1],
      progress,
    ),
    treesDarkened: smoothstep(
      CATACLYSM_THRESHOLDS.treesDarkened[0],
      CATACLYSM_THRESHOLDS.treesDarkened[1],
      progress,
    ),
    beleriandSunk: smoothstep(
      CATACLYSM_THRESHOLDS.beleriandSunk[0],
      CATACLYSM_THRESHOLDS.beleriandSunk[1],
      progress,
    ),
    numenorSubmerged: smoothstep(
      CATACLYSM_THRESHOLDS.numenorSubmerged[0],
      CATACLYSM_THRESHOLDS.numenorSubmerged[1],
      progress,
    ),
    baradDurFallen: smoothstep(
      CATACLYSM_THRESHOLDS.baradDurFallen[0],
      CATACLYSM_THRESHOLDS.baradDurFallen[1],
      progress,
    ),
  };
}

/** Return half value (Hard difficulty), rounded down. */
export const half = (n) => Math.floor((n || 0) / 2);

/** Return fifth value (Extreme difficulty), rounded down. */
export const fifth = (n) => Math.floor((n || 0) / 5);

/** Max Hit Points = floor((CON + SIZ) / 10) */
export const calcMaxHP = (con, siz) => Math.floor(((con || 0) + (siz || 0)) / 10);

/** Max Magic Points = floor(POW / 5) */
export const calcMaxMP = (pow) => Math.floor((pow || 0) / 5);

/** Starting Sanity = POW */
export const calcStartSan = (pow) => pow || 0;

/** Max Sanity = 99 - Cthulhu Mythos skill total */
export const calcMaxSan = (cthulhuMythos) => 99 - (cthulhuMythos || 0);

/**
 * Build & Damage Bonus lookup (CoC 7e core rules p.34)
 * STR + SIZ range → { build, damageBonus }
 */
export const calcBuildAndDB = (str, siz) => {
  const sum = (str || 0) + (siz || 0);
  if (sum <= 64)  return { build: -2, damageBonus: '-2' };
  if (sum <= 84)  return { build: -1, damageBonus: '-1' };
  if (sum <= 124) return { build:  0, damageBonus: '0' };
  if (sum <= 164) return { build:  1, damageBonus: '+1D4' };
  if (sum <= 204) return { build:  2, damageBonus: '+1D6' };
  if (sum <= 284) return { build:  3, damageBonus: '+2D6' };
  if (sum <= 364) return { build:  4, damageBonus: '+3D6' };
  if (sum <= 444) return { build:  5, damageBonus: '+4D6' };
  return              { build:  6, damageBonus: '+5D6' };
};

/**
 * Movement Rate based on STR, DEX vs SIZ (CoC 7e p.35)
 * Age-based modifier handled separately (we just expose the base).
 */
export const calcMovementRate = (str, dex, siz) => {
  if ((str || 0) < (siz || 0) && (dex || 0) < (siz || 0)) return 7;
  if ((str || 0) >= (siz || 0) || (dex || 0) >= (siz || 0)) return 8;
  return 9; // both STR and DEX exceed SIZ
};

// =========================================================
// [SON'S LANE] config.js — Tune game feel & scoring here!
// =========================================================
export const GAME_CONFIG = {
  // --- Speed & Steering ---
  baseSpeed: 480,        // Normal downhill speed (px/sec)
  tuckSpeed: 420,        // Holding UP (low drag)
  brakeSpeed: 150,       // Holding DOWN (speed check)
  carveSpeed: 260,       // Left/right turning speed

  // --- Jump & Duck ---
  jumpDuration: 0.65,    // Seconds spent in the air
  duckDuration: 0.55,    // Seconds spent crouching

  // --- Course Length ---
  finishDistance: 1000,  // Meters to finish line

  // --- Scoring & Tricks ---
  pointsPerMeter: 1,
  pointsJumpBonus: 100,
  pointsCloseCall: 120,
  wipeoutPenaltySec: 0.8
};
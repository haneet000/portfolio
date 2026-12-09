/**
 * Rollback toggle for the unified WebGL StageCanvas engine (Phase 3A).
 * Set NEXT_PUBLIC_UNIFIED_STAGE=false (or flip default to false) to revert
 * cleanly to the 4 legacy per-section <Canvas> components.
 */
export const USE_UNIFIED_STAGE =
  process.env.NEXT_PUBLIC_UNIFIED_STAGE !== "false";

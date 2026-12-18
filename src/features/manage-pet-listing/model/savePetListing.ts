/**
 * Pets are client-owned, so saving is instant. A short pause keeps the pending state
 * (disabled button + spinner) visible, the same way a real request would.
 */
export const SAVE_DELAY_MS = 400

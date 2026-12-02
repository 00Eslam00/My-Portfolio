/**
 * History state for a project opened from this page. Closing it can then go back one entry, so the
 * browser's back button and the close button do the same thing. A shared link has no such state and
 * closes by replacing itself with the home page.
 */
export const openState = { openedHere: true };

export const wasOpenedHere = (state: unknown): boolean =>
  typeof state === "object" && state !== null && "openedHere" in state;

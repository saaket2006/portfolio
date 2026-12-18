export const autosaveDelay = 900;

export function canAutosave(state: { revision: string | null; dirty: boolean; valid: boolean; saving: boolean; error: string }) {
  return Boolean(state.revision && state.dirty && state.valid && !state.saving && !state.error);
}

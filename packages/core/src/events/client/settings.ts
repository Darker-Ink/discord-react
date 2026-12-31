import type { SettingsEdit } from '@core/stores/userSettings';
import type { SettingsKind } from '@core/userSettings';

export interface SettingsClientEvents {
  /** Shown right away, and saved a bit later. */
  USER_SETTINGS_EDIT: SettingsEdit;

  /** `proto` is the whole message in base64, and has the edits with these ids in it. */
  USER_SETTINGS_LOADED: { kind: SettingsKind; proto: string; savedEdits: number[] };

  /** Changes that Discord didn't take, with its error, or that turned out to change nothing. */
  USER_SETTINGS_EDITS_DROPPED: { kind: SettingsKind; edits: number[]; error?: unknown };
}

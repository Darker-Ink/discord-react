import { SettingsType } from '@core/constants';
import { decodeSettings, type SettingsKind, type SettingsKinds } from '@core/userSettings';
import { editSection, mergeSettings, replaceSettings } from '@core/userSettings/sections';
import { createEventStore } from './createEventStore';

/** A change that isn't saved yet. */
export interface SettingsEdit {
  id: number;
  kind: SettingsKind;
  section: string;

  /** The id of an older edit that this one has in it. */
  replaces?: number;

  /**
   * Changes a copy of the section, or returns false when there's nothing to do. It runs again when the settings change
   * somewhere else before it's saved, so it has to set a value, not turn it around.
   */
  change: (section: never) => void | false;
}

type Settings = { [Kind in SettingsKind]: SettingsKinds[Kind] | null };

/** `settings` and `frecency` are what to show, with the changes that aren't saved yet. Null until they're loaded. */
export interface UserSettingsState extends Settings {
  /** What Discord has. */
  saved: Settings;

  /** Oldest first. */
  edits: SettingsEdit[];
}

const EMPTY: UserSettingsState = {
  settings: null,
  frecency: null,
  saved: { settings: null, frecency: null },
  edits: [],
};

const applyEdit = <Kind extends SettingsKind>(settings: SettingsKinds[Kind], kind: Kind, edit: SettingsEdit) => {
  try {
    return edit.kind === kind ? editSection(kind, settings, edit.section, edit.change) : settings;
  } catch (error) {
    console.error(`A change of ${edit.section} failed`, error);

    return settings;
  }
};

const update = <Kind extends SettingsKind>(
  state: UserSettingsState,
  kind: Kind,
  saved: SettingsKinds[Kind],
  edits = state.edits,
): UserSettingsState => {
  const edited = edits.reduce((settings, edit) => applyEdit(settings, kind, edit), saved);

  return {
    ...state,
    [kind]: replaceSettings(kind, state[kind], edited),
    saved: { ...state.saved, [kind]: saved },
    edits,
  };
};

const getVersion = (settings: SettingsKinds[SettingsKind] | null) => settings?.versions?.dataVersion ?? 0;

const merge = <Kind extends SettingsKind>(state: UserSettingsState, kind: Kind, proto: string, isPartial: boolean) => {
  const saved = state.saved[kind];
  const next = decodeSettings(kind, proto);

  // The answer to our own save can come before the event of an older one, and the other way around.
  if (saved && next.versions && getVersion(next) < getVersion(saved)) {
    return update(state, kind, saved);
  }

  if (isPartial) {
    // It's loaded with this change in it when it's needed.
    return saved ? update(state, kind, mergeSettings(kind, saved, next)) : state;
  }

  return update(state, kind, replaceSettings(kind, saved, next));
};

const getKind = (type: number): SettingsKind | null => {
  const kinds: Record<number, SettingsKind> = {
    [SettingsType.Preloaded]: 'settings',
    [SettingsType.Frecency]: 'frecency',
  };

  return kinds[type] ?? null;
};

export const createUserSettingsStore = createEventStore<UserSettingsState>({
  initialState: EMPTY,
  handlers: {
    READY: (state, { userSettings }) => update(state, 'settings', userSettings),

    USER_SETTINGS_PROTO_UPDATE: (state, { settings: { type, proto }, partial = false }) => {
      const kind = getKind(type);

      return kind ? merge(state, kind, proto, partial) : state;
    },

    USER_SETTINGS_EDIT: (state, edit) => {
      const settings = state[edit.kind];

      return {
        [edit.kind]: settings && applyEdit(settings, edit.kind, edit),
        edits: [...state.edits.filter(({ id }) => id !== edit.replaces), edit],
      };
    },

    USER_SETTINGS_LOADED: (state, { kind, proto, savedEdits }) => {
      const edits = state.edits.filter(({ id }) => !savedEdits.includes(id));

      return merge({ ...state, edits }, kind, proto, false);
    },

    USER_SETTINGS_EDITS_DROPPED: (state, { kind, edits: dropped }) => {
      const saved = state.saved[kind];
      const edits = state.edits.filter(({ id }) => !dropped.includes(id));

      return saved ? update(state, kind, saved, edits) : { edits };
    },

    LOGOUT: () => EMPTY,
  },
});

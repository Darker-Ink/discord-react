import type {
  ApplicationCommand,
  ApplicationCommandOption,
  ApplicationCommandOptionChoice,
  ApplicationCommandSection,
  CommandOptionValidationResult,
} from './applicationCommands';
import { createCommandSuggestions } from './applicationCommandAutocomplete';
import { createCommandOptionUpload, type CommandOptionUpload } from './uploads';

// The client keeps the chosen command per channel in its ApplicationCommandStore, the autocomplete choices bots
// answer with in ApplicationCommandAutocompleteStore and the files picked for attachment options in its upload store
// (by option name); here each chat input owns one of these.

export interface ApplicationCommandOptionState {
  hasValue: boolean;
  isActive: boolean;
  lastValidationResult: CommandOptionValidationResult | null;
}

export interface ApplicationCommandState {
  activeCommand: ApplicationCommand | null;
  activeCommandSection: ApplicationCommandSection | null;
  activeOptionName: string | null;
  preferredCommandId: string | null;
  optionStates: Record<string, ApplicationCommandOptionState>;
  /** Values to fill the options with when the command is picked. */
  initialValues: Record<string, { value: string | number | boolean }>;
}

/** A file that's on its way to the server while the rest of the command is filled in. */
export interface StartedUpload {
  id: string;
  cancel: () => void;
}

export type ApplicationCommandOptionStateChange = Partial<ApplicationCommandOptionState>;

const initialState = (): ApplicationCommandState => ({
  activeCommand: null,
  activeCommandSection: null,
  activeOptionName: null,
  preferredCommandId: null,
  optionStates: {},
  initialValues: {},
});

export const createApplicationCommandStore = () => {
  let state = initialState();
  const suggestions = createCommandSuggestions();
  let uploads = new Map<string, CommandOptionUpload>();
  const started = new Map<string, StartedUpload>();
  let version = 0;
  const listeners = new Set<() => void>();
  const emit = () => {
    version++;
    for (const listener of [...listeners]) listener();
  };

  const cancelUploads = (optionNames = [...started.keys()]) => {
    for (const name of optionNames) {
      started.get(name)?.cancel();
      started.delete(name);
    }
  };

  const setActiveCommand = ({
    command,
    section = null,
    initialValues,
  }: {
    command: ApplicationCommand | null;
    section?: ApplicationCommandSection | null;
    initialValues?: Record<string, { value: string | number | boolean }>;
  }) => {
    if (command?.id === state.activeCommand?.id) return;
    const optionStates: Record<string, ApplicationCommandOptionState> = {};
    for (const option of command?.options ?? [])
      optionStates[option.name] = { isActive: false, hasValue: false, lastValidationResult: null };
    state = {
      ...state,
      activeCommand: command,
      activeCommandSection: section,
      activeOptionName: null,
      preferredCommandId: null,
      initialValues: initialValues ?? {},
      optionStates,
    };
    suggestions.clear();
    cancelUploads();
    uploads = new Map();
    emit();
  };

  const setPreferredCommand = (commandId: string | null) => {
    if (
      commandId === state.preferredCommandId ||
      (state.preferredCommandId === null && commandId === (state.activeCommand?.id ?? null))
    )
      return;
    state = { ...state, activeCommand: null, activeOptionName: null, preferredCommandId: commandId, optionStates: {} };
    emit();
  };

  const updateOptions = (changes: Record<string, ApplicationCommandOptionStateChange>) => {
    const optionStates = { ...state.optionStates };
    let { activeOptionName } = state;
    for (const [name, change] of Object.entries(changes)) {
      if (!(name in state.optionStates)) continue;
      if (!(change.hasValue !== undefined ? change.hasValue : optionStates[name].hasValue)) {
        optionStates[name] = { hasValue: false, isActive: false, lastValidationResult: null };
        if (activeOptionName === name) activeOptionName = null;
        continue;
      }
      const previous = optionStates[name];
      optionStates[name] = {
        hasValue: true,
        isActive: change.isActive !== undefined ? change.isActive : previous.isActive,
        lastValidationResult:
          change.lastValidationResult !== undefined ? change.lastValidationResult : previous.lastValidationResult,
      };
      if (change.isActive !== undefined) {
        if (change.isActive) {
          if (activeOptionName != null && activeOptionName !== name)
            optionStates[activeOptionName] = { ...optionStates[activeOptionName], isActive: false };
          activeOptionName = name;
        } else if (name === activeOptionName) activeOptionName = null;
      }
    }
    if (activeOptionName !== state.activeOptionName) suggestions.clearFailure();
    state = { ...state, optionStates, activeOptionName };
    emit();
  };

  return {
    getState: () => state,
    getVersion: () => version,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getActiveCommand: () => state.activeCommand,
    getActiveCommandSection: () => state.activeCommandSection,
    getActiveOptionName: () => state.activeOptionName,
    getActiveOption: (): ApplicationCommandOption | null =>
      state.activeCommand?.options?.find((option) => option.name === state.activeOptionName) ?? null,
    getOption: (name: string) => state.activeCommand?.options?.find((option) => option.name === name),
    getOptionStates: () => state.optionStates,
    getOptionState: (name: string): ApplicationCommandOptionState | undefined => state.optionStates[name],
    getPreferredCommandId: () => state.preferredCommandId,
    setActiveCommand,
    setPreferredCommand,
    updateOptions,
    getAutocompleteChoices: suggestions.get,
    getLatestAutocompleteChoices: suggestions.getLatest,
    requestAutocomplete: (optionName: string, query: string, context: string) => {
      const requestId = suggestions.request(optionName, query, context);
      emit();
      return requestId;
    },
    answerAutocomplete: (requestId: number, choices: ApplicationCommandOptionChoice[]) => {
      if (suggestions.answer(requestId, choices)) emit();
    },
    failAutocomplete: (requestId: number) => {
      if (suggestions.fail(requestId)) emit();
    },
    hasAutocompleteFailed: suggestions.hasFailed,
    getUpload: (optionName: string): CommandOptionUpload | undefined => uploads.get(optionName),
    /** Puts a file in the option (in place of one it had). */
    setUpload: (optionName: string, file: File, start?: StartedUpload | null) => {
      cancelUploads([optionName]);
      if (start != null) started.set(optionName, start);
      uploads = new Map(uploads).set(optionName, createCommandOptionUpload(optionName, file));
      emit();
    },
    removeUpload: (optionName: string) => {
      if (!uploads.has(optionName)) return;
      cancelUploads([optionName]);
      uploads = new Map(uploads);
      uploads.delete(optionName);
      emit();
    },
    clearUploads: () => {
      if (uploads.size === 0) return;
      cancelUploads();
      uploads = new Map();
      emit();
    },
    getUploads: () => uploads,
    /** The ids of the files by option. They go with the command now, so nothing stops them anymore. */
    takeStartedUploads: () => {
      const ids = new Map([...started].map(([name, { id }]) => [name, id]));
      started.clear();
      return ids;
    },
    reset: () => {
      state = initialState();
      suggestions.clear();
      cancelUploads();
      uploads = new Map();
      emit();
    },
  };
};

export type ApplicationCommandStore = ReturnType<typeof createApplicationCommandStore>;

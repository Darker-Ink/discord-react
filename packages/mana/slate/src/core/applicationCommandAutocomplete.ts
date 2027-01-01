import type { ApplicationCommandOptionChoice } from './applicationCommands';

// What apps suggested for the options of the picked command, like the client's ApplicationCommandAutocompleteStore:
// by option and text, until something else that's filled in changes, because apps can look at all of it.

interface OptionSuggestions {
  /** The other values, as they were when the app was asked. */
  context: string;
  lastQuery: string | null;
  byQuery: Map<string, ApplicationCommandOptionChoice[]>;
  /** For the latest text that has an answer. What's picked from them is still right while new ones load. */
  latest?: ApplicationCommandOptionChoice[];
  /** Only the answer to the latest question counts. */
  requestId?: number;
}

export const createCommandSuggestions = () => {
  let options = new Map<string, OptionSuggestions>();
  let hasFailed = false;
  let lastRequestId = 0;

  const findByRequest = (id: number) => [...options.values()].find(({ requestId }) => requestId === id);

  return {
    clear: () => {
      options = new Map();
      hasFailed = false;
    },

    clearFailure: () => {
      hasFailed = false;
    },

    hasFailed: () => hasFailed,
    get: (optionName: string, query: string) => options.get(optionName)?.byQuery.get(query),
    getLatest: (optionName: string) => options.get(optionName)?.latest,

    /** The text changed. Gives an id for the question when the app has to be asked. */
    request: (optionName: string, query: string, context: string): number | null => {
      let option = options.get(optionName);

      if (option?.context !== context) {
        option = { context, lastQuery: null, byQuery: new Map() };
        options.set(optionName, option);
      }

      const isWaiting = option.lastQuery === query && option.requestId != null;
      const known = option.byQuery.get(query);

      option.lastQuery = query;

      if (known != null) {
        option.latest = known;
        option.requestId = undefined;
        hasFailed = false;

        return null;
      }

      if (isWaiting) return null;

      option.requestId = ++lastRequestId;
      hasFailed = false;

      return option.requestId;
    },

    /** Gives back whether anybody still waits for it. */
    answer: (requestId: number, choices: ApplicationCommandOptionChoice[]) => {
      const option = findByRequest(requestId);

      if (option?.lastQuery == null) return false;

      option.byQuery.set(option.lastQuery, choices);
      option.latest = choices;
      option.requestId = undefined;
      hasFailed = false;

      return true;
    },

    fail: (requestId: number) => {
      const option = findByRequest(requestId);

      if (option == null) return false;

      option.requestId = undefined;
      hasFailed = true;

      return true;
    },
  };
};

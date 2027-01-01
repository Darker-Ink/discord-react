import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { data } from '@settings/definitions';

/** A game that was open once, or that the user added. */
export interface RegisteredGame {
  /** Discord's. Null for programs that it doesn't know. */
  id: string | null;

  name: string;
  exePath: string;
  cmdLine: string;

  /** In milliseconds. Null when it was never in front. */
  lastPlayed: number | null;

  /** The user added it, or gave it another name. */
  isAdded: boolean;

  /** Others see it while it's open. */
  isDetected: boolean;
}

const isGame = (value: unknown): value is RegisteredGame => {
  return typeof value === 'object' && value !== null && 'exePath' in value && 'name' in value;
};

/** Only for this device, like in Discord. */
export const registeredGames = defineSettings({
  id: 'registeredGames',
  title: t.REGISTERED_GAMES,
  hasOwnPage: true,
  settings: {
    list: data<RegisteredGame[]>({
      default: [],
      isValid: (value): value is RegisteredGame[] => Array.isArray(value) && value.every(isGame),
    }),
  },
});

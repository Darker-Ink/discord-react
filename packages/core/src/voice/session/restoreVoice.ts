import type { ActionContext } from '@core/actions/context';
import { MINUTE } from '@core/constants';
import type { VoiceBrowser } from '@core/voice/browser';

const STORAGE_KEY = 'voice-channel';

/** A call from before this isn't the one that the user expects to be in. */
const LIFETIME = 5 * MINUTE;

interface SavedChannel {
  userId: string;
  guildId: string | null;
  channelId: string;

  /** When it still worked, in milliseconds. */
  time: number;
}

const read = (storage: ActionContext['storage']): SavedChannel | null => {
  try {
    return JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null') as SavedChannel | null;
  } catch {
    return null;
  }
};

/** Puts the user back into their call when they only loaded the page again. */
export const restoreVoice = ({ dispatcher, stores, storage }: ActionContext, browser: VoiceBrowser) => {
  let saved = browser.isReload() ? read(storage) : null;

  dispatcher.subscribe('RTC_CONNECTION_CHANGE', ({ streamKey, change }) => {
    const { userId, guildId, channelId } = stores.ownVoice.getState();

    if (streamKey !== null) {
      return;
    }

    if (channelId === null) {
      storage?.removeItem(STORAGE_KEY);
    } else if (userId && (change?.state === 'rtc-connected' || change?.pings?.length)) {
      const current: SavedChannel = { userId, guildId, channelId, time: Date.now() };

      storage?.setItem(STORAGE_KEY, JSON.stringify(current));
    }
  });

  dispatcher.subscribe('READY', ({ user }) => {
    const channel = saved;

    // Only for the first time. Later it's up to the connection that's there.
    saved = null;

    if (
      channel?.userId === user.id &&
      Date.now() - channel.time < LIFETIME &&
      stores.ownVoice.getState().channelId === null
    ) {
      dispatcher.dispatch('VOICE_CHANNEL_SELECT', { guildId: channel.guildId, channelId: channel.channelId });
    }
  });
};

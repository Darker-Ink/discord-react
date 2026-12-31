import type { Activity, Presence } from '@core/types';
import type { UserSettings } from './messages';

const CUSTOM_STATUS = 4;

export type OwnPresence = Pick<Presence, 'status'> & { activities: Activity[] };

const getCustomStatus = (settings: UserSettings | null): Activity[] => {
  const custom = settings?.status?.customStatus;

  if (!custom || (custom.expiresAtMs && custom.expiresAtMs < Date.now())) {
    return [];
  }

  const { text, emojiId, emojiName } = custom;

  if (!text && !emojiName) {
    return [];
  }

  return [
    {
      type: CUSTOM_STATUS,
      name: 'Custom Status',
      state: text || null,
      emoji: emojiName ? { id: emojiId ? String(emojiId) : null, name: emojiName } : null,
    },
  ];
};

/** What others see of the user. The gateway only sends the presences of other people. */
export const getOwnPresence = (settings: UserSettings | null): OwnPresence => ({
  status: (settings?.status?.status?.value ?? 'online') as Presence['status'],
  activities: getCustomStatus(settings),
});

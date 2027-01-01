import type { APIEmoji } from 'discord-api-types/v10';
import { ActivityType } from '@core/constants';
import type { Activity } from '@core/types';
import type { UserSettings } from './messages';

/**
 * The custom status as others see it. `findEmoji` looks up one of a server, because the settings don't say if it's
 * animated.
 */
export const getCustomStatus = (
  settings: UserSettings | null,
  findEmoji: (id: string) => APIEmoji | undefined,
): Activity | null => {
  const custom = settings?.status?.customStatus;

  if (!custom || (custom.expiresAtMs && custom.expiresAtMs < Date.now())) {
    return null;
  }

  const { text, emojiId, emojiName, expiresAtMs: expiresAt } = custom;
  const serverEmoji = emojiId ? findEmoji(String(emojiId)) : undefined;
  const isMissing = Boolean(emojiId) && !serverEmoji;
  const name = serverEmoji?.name ?? emojiName;

  if (!text && (!name || isMissing)) {
    return null;
  }

  return {
    type: ActivityType.Custom,
    name: 'Custom Status',
    ...(text && { state: text }),
    ...(expiresAt && { timestamps: { end: Number(expiresAt) } }),
    emoji: name && !isMissing ? { id: serverEmoji?.id ?? null, name, animated: serverEmoji?.animated ?? false } : null,
  };
};

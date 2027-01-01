import type { Presence } from '@discord-react/core';
import { ActivityTypes } from 'discord-mana';

export const HEADER_HEIGHT = 42;

export const ROW_HEIGHT = 42;

const ROW_WITH_STATUS_HEIGHT = 44;

/** Whether there's a second line under the name. */
const hasStatusLine = (presence: Presence | undefined) => {
  if (!presence?.activities || presence.status === 'offline' || presence.status === 'invisible') {
    return false;
  }

  return presence.activities.some(({ type, state, emoji }) => {
    return type === ActivityTypes.CUSTOM_STATUS ? Boolean(state?.trim() || emoji) : type !== ActivityTypes.HANG_STATUS;
  });
};

export const getRowHeight = (presence: Presence | undefined) => {
  return hasStatusLine(presence) ? ROW_WITH_STATUS_HEIGHT : ROW_HEIGHT;
};

import { isBlocked, isBlockedOrIgnored, type Message, type RelationshipsState } from '@discord-react/core';
import { MessageType } from 'discord-mana';
import type { HiddenReason } from './buildStream';

/** Why the user doesn't want to see a message, if so. */
export const getHiddenReason = (relationships: RelationshipsState, { author, type }: Message): HiddenReason | null => {
  // Moderators need these, whoever they're about.
  if (type === MessageType.AutoModerationAction || !isBlockedOrIgnored(relationships, author.id)) {
    return null;
  }

  return isBlocked(relationships, author.id) ? 'blocked' : 'ignored';
};

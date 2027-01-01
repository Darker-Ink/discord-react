import { intl, t } from '@discord-react/intl';
import type { APIMessage } from 'discord-mana';
import { client } from '@/shared/lib/client';

const ACCESSIBILITY_URL = 'https://discord.com/accessibility';

const createReaction = (name: string, count: number, me: boolean) => ({
  emoji: { id: null, name, animated: false },
  count,
  count_details: { burst: 0, normal: count },
  me,
  me_burst: false,
  burst_colors: [],
});

const createMessage = (id: string, content: string, reactions: APIMessage['reactions'] = []): APIMessage =>
  ({
    id,
    channel_id: '1337',
    guild_id: '1337',
    type: 0,
    author: client.stores.currentUser.getState().user,
    content,
    reactions,
    timestamp: new Date().toISOString(),
    edited_timestamp: null,
  }) as unknown as APIMessage;

/** Two messages that the user could have written. */
export const createExampleMessages = (hasReactions: boolean) => [
  createMessage(
    '1',
    intl.string(t.ACCESSIBILITY_EXAMPLE_MESSAGE_1),
    hasReactions ? [createReaction('🥀', 3, true), createReaction('🪤', 1, false)] : [],
  ),
  createMessage('2', intl.formatToPlainString(t.ACCESSIBILITY_EXAMPLE_MESSAGE_2, { link: ACCESSIBILITY_URL })),
];

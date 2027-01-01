import { APIError } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { defineAlert } from '@/features/modals';
import { client } from '@/shared/lib/client';

const rateLimited = defineAlert(() => ({
  title: intl.string(t.GENERIC_ERROR_TITLE),
  subtitle: intl.string(t.RATE_LIMITED),
}));

/** Removes an emoji that has a new version. When Discord is too busy for that, both are kept. */
export const replaceEmoji = async (guildId: string, emojiId: string, replacementId: string) => {
  try {
    await client.expressions.deleteEmoji(guildId, emojiId, replacementId);
  } catch (error) {
    if (!(error instanceof APIError && error.status === 429)) {
      throw error;
    }

    void rateLimited.open({});
  }
};

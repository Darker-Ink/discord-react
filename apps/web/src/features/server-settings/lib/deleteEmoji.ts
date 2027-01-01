import { HttpStatus, APIError } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { defineAlert } from '@/features/modals';
import { client } from '@/shared/lib/client';

const rateLimited = defineAlert(() => ({
  title: intl.string(t.GENERIC_ERROR_TITLE),
  subtitle: intl.string(t.RATE_LIMITED),
}));

/** Removes an emoji. When it has a new version and Discord is too busy for that, both are kept. */
export const deleteEmoji = async (guildId: string, emojiId: string, replacementId?: string) => {
  try {
    await client.expressions.deleteEmoji(guildId, emojiId, replacementId);
  } catch (error) {
    if (!(error instanceof APIError && error.status === HttpStatus.TooManyRequests)) {
      throw error;
    }

    void rateLimited.open({});
  }
};

import { APIError, ErrorCode } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { APIGuildForumTag } from 'discord-api-types/v10';
import { defineAlert } from '@/features/modals';
import { client } from '@/shared/lib/client';

type NewTag = Omit<APIGuildForumTag, 'id'>;

/** A forum where every post needs a tag has to keep one that everyone can use. */
const NON_MODERATED_TAG_REQUIRED = 40066;

const tagError = defineAlert(({ title, text }: { title: string; text: string }) => ({ title, subtitle: text }));

/** The modal is already closed when something goes wrong, so it's told in one of its own. */
const showError = (error: unknown, title: string) => {
  if (!(error instanceof APIError)) {
    return;
  }

  if (error.code === NON_MODERATED_TAG_REQUIRED) {
    void tagError.open({ title, text: intl.string(t.FORUM_POST_NON_MODERATED_TAG_REQUIRED) });
  } else if (
    error.code === ErrorCode.InvalidFormBody &&
    Object.keys(error.fields).some((key) => /^emoji\b/.test(key))
  ) {
    void tagError.open({
      title: intl.string(t.FORUM_TAG_EDIT_ERROR),
      text: intl.string(t.FORUM_POST_TAG_UPDATE_EMOJI_FAILED),
    });
  }
};

/** Discord says nothing when a new tag can't be made. */
export const createTag = (channelId: string, tag: NewTag) => {
  client.channels.createTag(channelId, tag).catch(() => undefined);
};

export const updateTag = (channelId: string, tagId: string, tag: NewTag) => {
  client.channels.updateTag(channelId, tagId, tag).catch((error) => {
    showError(error, intl.string(t.FORUM_TAG_EDIT_ERROR));
  });
};

export const deleteTag = (channelId: string, tagId: string) => {
  client.channels.deleteTag(channelId, tagId).catch((error) => {
    showError(error, intl.string(t.FORUM_TAG_REMOVE_ERROR));
  });
};

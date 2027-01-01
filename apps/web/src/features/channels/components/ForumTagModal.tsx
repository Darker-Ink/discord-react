import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useRef, useState } from 'react';
import type { APIGuildForumTag } from 'discord-api-types/v10';
import {
  Button,
  Checkbox,
  CircleXIcon,
  EmojiIntention,
  Stack,
  TextInput,
  type EmojiPickerGuild,
  type ModalRenderProps,
} from 'discord-mana';
import { FormModal, useSubmit } from '@/features/modals';
import { EmojiButton } from '@/shared/components/EmojiButton';
import { client } from '@/shared/lib/client';
import styles from './ForumTagModal.module.css';

interface ForumTagModalProps extends ModalRenderProps {
  channel: { id: string; guild_id?: string };

  /** The tag to change. Without one a new tag is made. */
  tag?: APIGuildForumTag;

  /** The server and its emoji. */
  emojiGuilds?: EmojiPickerGuild[];
}

interface TagEmoji {
  id: string | null;
  name: string | null;
  animated?: boolean;
}

const getTagEmoji = (tag?: APIGuildForumTag): TagEmoji | null => {
  return tag && (tag.emoji_id || tag.emoji_name) ? { id: tag.emoji_id, name: tag.emoji_name } : null;
};

/** Makes or changes a tag that sorts the posts of a forum. */
export const ForumTagModal = ({ channel, tag, emojiGuilds, ...props }: ForumTagModalProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(tag?.name ?? '');
  const [emoji, setEmoji] = useState(() => getTagEmoji(tag));
  const [isModerated, setModerated] = useState(tag?.moderated ?? false);

  const removal = useSubmit(() => tag && client.channels.deleteTag(channel.id, tag.id), props.onClose);

  const hasChanged =
    name !== tag?.name ||
    (emoji?.id ?? null) !== tag.emoji_id ||
    (!emoji?.id && (emoji?.name ?? null) !== tag.emoji_name) ||
    isModerated !== tag.moderated;

  const save = () => {
    const draft = {
      name: name.trim(),
      emoji_id: emoji?.id ?? null,
      emoji_name: emoji?.id ? null : (emoji?.name ?? null),
      moderated: isModerated,
    };

    return tag ? client.channels.updateTag(channel.id, tag.id, draft) : client.channels.createTag(channel.id, draft);
  };

  const clear = () => {
    setName('');
    setEmoji(null);
    inputRef.current?.focus();
  };

  return (
    <FormModal
      {...props}
      title={tag ? intl.string(t.FORUM_TAG_EDIT) : intl.string(t.FORUM_TAG_CREATE)}
      subtitle={intl.string(t.FORUM_TAG_CREATE_DESCRIPTION)}
      submitText={intl.string(t.SAVE)}
      canSubmit={name.trim() !== '' && hasChanged}
      onSubmit={save}
      actionBarInput={
        tag && (
          <Button
            variant="critical-secondary"
            text={intl.string(t.FORUM_TAG_REMOVE)}
            type="button"
            loading={removal.isPending}
            onClick={() => void removal.submit()}
          />
        )
      }
    >
      <Stack gap={16}>
        <TextInput
          autoFocus
          inputRef={inputRef}
          maxLength={MaxLength.ForumTag}
          placeholder={intl.string(t.FORUM_TAG_CREATE_PLACEHOLDER)}
          value={name}
          onChange={setName}
          error={removal.error}
          leading={{
            button: (
              <EmojiButton
                className={styles.emojiButton}
                emoji={emoji ? { ...emoji, name: emoji.name ?? '' } : undefined}
                position="left"
                align="bottom"
                pickerIntention={EmojiIntention.COMMUNITY_CONTENT}
                guildId={channel.guild_id}
                guilds={emojiGuilds}
                onSelect={setEmoji}
              />
            ),
          }}
          trailing={
            name || emoji
              ? {
                  icon: CircleXIcon,
                  onClick: clear,
                  type: 'button',
                  'aria-label': intl.string(t.FORUM_TAG_EDIT_RESET_LABEL),
                }
              : undefined
          }
        />

        <Checkbox
          label={intl.string(t.FORUM_MODERATED_TAG_CHECKBOX)}
          labelType="secondary"
          checked={isModerated}
          onChange={setModerated}
        />
      </Stack>
    </FormModal>
  );
};

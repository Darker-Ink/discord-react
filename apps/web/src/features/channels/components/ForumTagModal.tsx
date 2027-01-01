import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import type { APIGuildForumTag } from 'discord-api-types/v10';
import { Button, Checkbox, CircleXIcon, EmojiIntention, Stack, TextInput, type ModalRenderProps } from 'discord-mana';
import { createTag, deleteTag, updateTag } from '@/features/channels/lib/tagActions';
import { FormModal } from '@/features/modals';
import { EmojiButton } from '@/shared/components/EmojiButton';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useChannel } from '@/shared/hooks/useEntities';
import styles from './ForumTagModal.module.css';

interface ForumTagModalProps extends ModalRenderProps {
  channel: { id: string; guild_id?: string };

  /** The tag to change. Without one a new tag is made. */
  tag?: APIGuildForumTag;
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
export const ForumTagModal = ({ channel, tag, ...props }: ForumTagModalProps) => {
  const emojiPicker = useEmojiPicker(useChannel(channel.id));
  const [name, setName] = useState(tag?.name ?? '');
  const [emoji, setEmoji] = useState(() => getTagEmoji(tag));
  const [isModerated, setModerated] = useState(tag?.moderated ?? false);

  const hasChanged =
    name !== tag?.name ||
    (emoji?.id ?? null) !== tag.emoji_id ||
    (!emoji?.id && (emoji?.name ?? null) !== tag.emoji_name) ||
    isModerated !== tag.moderated;

  const save = () => {
    const draft = { name, emoji_id: emoji?.id ?? null, emoji_name: emoji?.name ?? null, moderated: isModerated };

    if (tag) {
      updateTag(channel.id, tag.id, draft);
    } else {
      createTag(channel.id, draft);
    }
  };

  const clear = () => {
    setName('');
    setEmoji(null);
  };

  return (
    <FormModal
      {...props}
      title={tag ? intl.string(t.FORUM_TAG_EDIT) : intl.string(t.FORUM_TAG_CREATE)}
      subtitle={intl.string(t.FORUM_TAG_CREATE_DESCRIPTION)}
      submitText={intl.string(t.SAVE)}
      canSubmit={name !== '' && hasChanged}
      focusesSubmit
      onSubmit={save}
      actionBarInput={
        tag && (
          <Button
            variant="critical-secondary"
            text={intl.string(t.FORUM_TAG_REMOVE)}
            type="button"
            onClick={() => {
              deleteTag(channel.id, tag.id);
              void props.onClose();
            }}
          />
        )
      }
    >
      <Stack gap={16}>
        <TextInput
          autoFocus
          maxLength={MaxLength.ForumTag}
          placeholder={intl.string(t.FORUM_TAG_CREATE_PLACEHOLDER)}
          value={name}
          onChange={setName}
          leading={{
            button: (
              <EmojiButton
                className={emoji ? styles.chosenEmoji : styles.emojiButton}
                emoji={emoji ? { ...emoji, name: emoji.name ?? '' } : undefined}
                position="left"
                align="bottom"
                pickerIntention={EmojiIntention.COMMUNITY_CONTENT}
                guildId={channel.guild_id}
                {...emojiPicker}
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

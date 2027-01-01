import { isCategory, isThread, MaxLength, Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { TextInput } from 'discord-mana';
import { useChannelNameInput } from '@/features/channels/hooks/useChannelNameInput';
import { NameEmojiButton } from '@/features/channels/components/NameEmojiButton';
import { useOverview } from '@/features/channel-settings/pages/overview/hooks/useOverview';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useIsPost } from '@/shared/hooks/useIsPost';
import styles from './NameField.module.css';

const useLabel = () => {
  const { channel } = useOverview();
  const isPost = useIsPost(channel);

  if (isCategory(channel)) {
    return t.CATEGORY_NAME;
  }

  if (isPost) {
    return t.FORUM_POST_TITLE;
  }

  return isThread(channel) ? t.THREAD_NAME : t.FORM_LABEL_CHANNEL_NAME;
};

export const NameField = () => {
  const { channel, values, errors, can, canManage, change } = useOverview();
  const label = useLabel();
  const isOwner = useCurrentUser()?.id === channel.owner_id;
  const canRename = isOwner ? can(Permissions.SendMessages) : canManage;

  const { inputRef, onType, insertEmoji } = useChannelNameInput({
    type: channel.type,
    value: values.name,
    onChange: (name) => change({ name }),
  });

  return (
    <TextInput
      label={intl.string(label)}
      inputRef={inputRef}
      value={values.name}
      onChange={onType}
      error={errors.name}
      autoFocus
      disabled={!canRename}
      maxLength={MaxLength.ChannelName}
      trailing={canRename ? { button: <NameEmojiButton className={styles.emoji} onSelect={insertEmoji} /> } : undefined}
    />
  );
};

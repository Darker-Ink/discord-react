import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import { Text, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import type { ChannelSummary } from '@/shared/lib/channels';
import { MAX_CHANNEL_NAME_LENGTH } from './ChannelNameField';
import styles from './FavoriteNameModal.module.css';

interface FavoriteNameModalProps extends ModalRenderProps {
  channel: ChannelSummary;

  /** What it's called in Favorites now. */
  nickname?: string;

  /** An empty name brings back the channel's own. */
  onSave: (nickname: string) => unknown;
}

/** Names a channel or category in Favorites. */
export const FavoriteNameModal = ({ channel, nickname = '', onSave, ...props }: FavoriteNameModalProps) => {
  const [name, setName] = useState(nickname);
  const isCategory = channel.type === ChannelType.GuildCategory;
  const title = isCategory ? intl.string(t.FAVORITES_RENAME_CATEGORY) : intl.string(t.CHANGE_NICKNAME);

  return (
    <FormModal {...props} title={title} submitText={title} onSubmit={() => onSave(name)}>
      <TextInput
        label={isCategory ? intl.string(t.CATEGORY_NAME) : intl.string(t.NICKNAME)}
        placeholder={channel.name ?? undefined}
        maxLength={MAX_CHANNEL_NAME_LENGTH}
        autoFocus
        value={name}
        onChange={setName}
      />

      <Text className={styles.note} variant="body-sm/normal">
        {intl.string(t.FAVORITES_SET_NICKNAME_DESCRIPTION)}
      </Text>
    </FormModal>
  );
};

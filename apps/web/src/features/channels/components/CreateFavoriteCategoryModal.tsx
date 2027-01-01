import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import type { ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { ChannelNameField } from './ChannelNameField';

interface CreateFavoriteCategoryModalProps extends ModalRenderProps {
  onCreate: (name: string) => unknown;
}

/** A category in Favorites. Categories of a server come from `CreateChannelModal`. */
export const CreateFavoriteCategoryModal = ({ onCreate, ...props }: CreateFavoriteCategoryModalProps) => {
  const [name, setName] = useState('');

  return (
    <FormModal
      {...props}
      title={intl.string(t.CREATE_CATEGORY)}
      submitText={intl.string(t.CREATE_CATEGORY)}
      canSubmit={name.trim() !== ''}
      onSubmit={() => onCreate(name)}
    >
      <ChannelNameField type={ChannelType.GuildCategory} value={name} onChange={setName} hideEmojiButton />
    </FormModal>
  );
};

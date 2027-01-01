import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import { Select, Stack, TextButton, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import type { ChannelSummary } from '@/shared/lib/channels';
import { canCreateType, type CreatableChannelType } from '@/features/channels/lib/channelTypes';
import { createPrivateOverwrites, type GuildInfo, type OwnMember } from '@/features/channels/lib/permissions';
import { client } from '@/shared/lib/client';
import type { Channel } from '@discord/core';
import { ChannelNameField } from './ChannelNameField';
import { PrivateChannelType } from './PrivateChannelType';

const TYPES: CreatableChannelType[] = [
  ChannelType.GuildText,
  ChannelType.GuildVoice,
  ChannelType.GuildStageVoice,
  ChannelType.GuildForum,
  ChannelType.GuildMedia,
];

const NO_CATEGORY = 'none';

/** Discord doesn't say what went wrong here. */
const ignoreError = () => undefined;

interface CreatePrivateChannelModalProps extends ModalRenderProps {
  guild: GuildInfo;
  member: OwnMember;
  categories: Pick<ChannelSummary, 'id' | 'name'>[];
  onCreated: (channel: Channel) => void;
}

/** Makes a channel from the server's settings that only gets shown to the roles picked there. */
export const CreatePrivateChannelModal = ({
  guild,
  member,
  categories,
  onCreated,
  ...props
}: CreatePrivateChannelModalProps) => {
  const [categoryId, setCategoryId] = useState<string>(NO_CATEGORY);
  const [type, setType] = useState<CreatableChannelType>(ChannelType.GuildText);
  const [name, setName] = useState('');

  const create = async () => {
    const channel = await client.channels.create(guild.id, {
      type,
      name,
      parent_id: categoryId === NO_CATEGORY ? undefined : categoryId,
      permission_overwrites: createPrivateOverwrites({ guild, type, audience: [] }),
    });

    onCreated(channel);
  };

  return (
    <FormModal
      {...props}
      title={intl.string(t.CREATE_CHANNEL)}
      cancelText={null}
      actionBarInput={<TextButton text={intl.string(t.BACK)} onClick={props.onClose} />}
      submitText={intl.string(t.SAVE)}
      canSubmit={name !== ''}
      onSubmit={create}
      onError={ignoreError}
    >
      <Stack gap={16}>
        <Select
          label={intl.string(t.CATEGORY)}
          placeholder={intl.string(t.CREATE_CHANNEL_MODAL_CATEGORY_PLACEHOLDER)}
          selectionMode="single"
          fullWidth
          value={categoryId}
          onSelectionChange={(id) => setCategoryId(id as string)}
          options={[
            { id: NO_CATEGORY, value: NO_CATEGORY, label: intl.string(t.UNCATEGORIZED) },
            ...categories.map(({ id, name: label }) => ({ id, value: id, label: label ?? '' })),
          ]}
        />

        <PrivateChannelType
          types={TYPES.filter((option) => canCreateType(option, guild, member))}
          value={type}
          onChange={setType}
        />

        <ChannelNameField type={type} value={name} onChange={setName} hideEmojiButton />
      </Stack>
    </FormModal>
  );
};

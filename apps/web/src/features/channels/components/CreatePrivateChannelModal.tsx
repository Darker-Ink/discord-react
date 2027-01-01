import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import { RadioGroup, Select, Stack, TextButton, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { formatChannelName, type ChannelSummary } from '@/shared/lib/channels';
import { canCreateType, createTypeOptions, type CreatableChannelType } from '@/features/channels/lib/channelTypes';
import { createPrivateOverwrites, type GuildInfo, type OwnMember } from '@/features/channels/lib/permissions';
import { client } from '@/shared/lib/client';
import type { Channel } from '@discord/core';
import { ChannelNameField } from './ChannelNameField';

const TYPES: CreatableChannelType[] = [
  ChannelType.GuildText,
  ChannelType.GuildVoice,
  ChannelType.GuildStageVoice,
  ChannelType.GuildForum,
  ChannelType.GuildMedia,
];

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
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [type, setType] = useState<CreatableChannelType>(ChannelType.GuildText);
  const [name, setName] = useState('');

  const changeType = (next: CreatableChannelType) => {
    setType(next);
    setName((current) => formatChannelName(next, current));
  };

  const create = async () => {
    const channel = await client.channels.create(guild.id, {
      type,
      name,
      parent_id: categoryId ?? undefined,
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
      canSubmit={name.trim() !== ''}
      onSubmit={create}
    >
      <Stack gap={16}>
        <Select
          label={intl.string(t.CATEGORY)}
          placeholder={intl.string(t.CREATE_CHANNEL_MODAL_CATEGORY_PLACEHOLDER)}
          selectionMode="single"
          fullWidth
          clearable
          value={categoryId}
          onSelectionChange={(id) => setCategoryId((id as string | null | undefined) ?? null)}
          options={categories.map((category) => ({
            id: category.id,
            value: category.id,
            label: category.name ?? '',
          }))}
        />

        <RadioGroup
          label={intl.string(t.CHANNEL_TYPE)}
          options={createTypeOptions(TYPES.filter((option) => canCreateType(option, guild, member)))}
          value={type}
          onChange={changeType}
        />

        <ChannelNameField type={type} value={name} onChange={setName} hideEmojiButton />
      </Stack>
    </FormModal>
  );
};

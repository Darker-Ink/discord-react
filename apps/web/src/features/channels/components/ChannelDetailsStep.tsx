import type { ReactNode } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import { LockIcon, Modal, RadioGroup, Stack, Switch, type ModalRenderProps } from 'discord-mana';
import { getChannelLabel } from '@/shared/lib/channels';
import type { NewChannelOptions, NewChannelState } from '@/features/channels/hooks/useNewChannel';
import { canCreateType, createTypeOptions, type CreatableChannelType } from '@/features/channels/lib/channelTypes';
import { AnnouncementNote } from './AnnouncementNote';
import { ChannelErrorNotice } from './ChannelErrorNotice';
import { ChannelNameField } from './ChannelNameField';
import { MissingPermissions } from './MissingPermissions';

const TYPES: CreatableChannelType[] = [
  ChannelType.GuildText,
  ChannelType.GuildVoice,
  ChannelType.GuildForum,
  ChannelType.GuildMedia,
  ChannelType.GuildAnnouncement,
  ChannelType.GuildStageVoice,
];

interface ChannelDetailsStepProps
  extends ModalRenderProps, Pick<NewChannelOptions, 'guild' | 'member' | 'category' | 'duplicateOf' | 'initialType'> {
  newChannel: NewChannelState;
  submitText: string;
  isPending: boolean;
  makesProfilePublic?: boolean;
  error?: string;
  nameError?: string;

  /** What gets the focus first. */
  focuses: 'name' | 'submit';
}

/** The type, the name and whether it's private. */
export const ChannelDetailsStep = ({
  newChannel,
  guild,
  member,
  category,
  duplicateOf,
  initialType,
  submitText,
  isPending,
  makesProfilePublic,
  error,
  nameError,
  focuses,
  onClose,
  ...props
}: ChannelDetailsStepProps) => {
  const { type, setType, name, setName, isPrivate, setPrivate, canBePrivate, canMakePrivate } = newChannel;
  const isCategory = type === ChannelType.GuildCategory;
  const kind = isCategory ? 'Category' : 'Channel';

  // An answer from Discord goes first.
  const problem = error ?? (isPrivate && !canMakePrivate && <MissingPermissions type={type} />);

  let helperText: ReactNode;

  if (duplicateOf) {
    helperText = (
      <>
        A new channel will be created with the same permissions, user limit and bitrate as{' '}
        <strong>{getChannelLabel(duplicateOf)}</strong>.
      </>
    );
  } else if (initialType === ChannelType.GuildForum) {
    helperText = 'Setting a clear title and specific purpose on your forum helps your members engage more!';
  }

  return (
    <Modal
      {...props}
      onClose={onClose}
      title={`${duplicateOf ? 'Duplicate' : 'Create'} ${kind}`}
      subtitle={category && `in ${category.name}`}
      preview={problem && <ChannelErrorNotice>{problem}</ChannelErrorNotice>}
      actions={[
        { text: 'Cancel', variant: 'secondary', type: 'button', onClick: onClose },
        {
          text: newChannel.asksForMembers ? 'Next' : submitText,
          variant: 'primary',
          type: 'submit',
          autoFocus: focuses === 'submit',
          disabled: !newChannel.isValid || isPending,
        },
      ]}
    >
      <Stack gap={20}>
        {!duplicateOf && !isCategory && (
          <RadioGroup
            label="Channel Type"
            options={createTypeOptions(
              TYPES.filter((option) => canCreateType(option, guild, member)),
              isPrivate,
            )}
            value={type as CreatableChannelType}
            onChange={setType}
          />
        )}

        <ChannelNameField
          type={type}
          value={name}
          onChange={setName}
          isPrivate={isPrivate}
          helperText={helperText}
          error={nameError}
          autoFocus={focuses === 'name'}
        />

        {type === ChannelType.GuildAnnouncement && <AnnouncementNote makesProfilePublic={makesProfilePublic} />}

        {canBePrivate && (
          <Switch
            label={`Private ${kind}`}
            description={
              isCategory
                ? 'By making a category private, only select members and roles will be able to view this category. Linked channels in this category will automatically match to this setting.'
                : 'Only selected members and roles will be able to view this channel.'
            }
            icon={LockIcon}
            checked={isPrivate}
            onChange={setPrivate}
          />
        )}
      </Stack>
    </Modal>
  );
};

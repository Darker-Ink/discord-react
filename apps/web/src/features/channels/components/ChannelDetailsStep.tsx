import { intl, t } from '@discord/i18n';
import type { ReactNode } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import { Anchor, LockIcon, Modal, RadioGroup, Stack, Switch, type ModalRenderProps } from 'discord-mana';
import { getChannelLabel } from '@/shared/lib/channels';
import type { NewChannelOptions, NewChannelState } from '@/features/channels/hooks/useNewChannel';
import { canCreateType, createTypeOptions, type CreatableChannelType } from '@/features/channels/lib/channelTypes';
import { channelModals } from '@/features/channels/modals';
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

  // An answer from Discord goes first.
  const problem = error ?? (isPrivate && !canMakePrivate && <MissingPermissions type={type} />);

  let helperText: ReactNode;

  if (duplicateOf) {
    helperText = intl.format(t.CLONE_CHANNEL_HELP, { name: getChannelLabel(duplicateOf) });
  } else if (initialType === ChannelType.GuildForum) {
    helperText = intl.format(t.FORUM_CHANNEL_NAME_NOTE, {
      forumUpsellHook: (text, key) => (
        <Anchor key={key} onClick={() => void channelModals.forumExamples.open()}>
          {text}
        </Anchor>
      ),
    });
  }

  return (
    <Modal
      {...props}
      onClose={onClose}
      title={duplicateOf ? intl.string(t.CLONE_CHANNEL) : submitText}
      subtitle={category && intl.format(t.IN_CATEGORY, { categoryName: category.name ?? '' })}
      preview={problem && <ChannelErrorNotice>{problem}</ChannelErrorNotice>}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', type: 'button', onClick: onClose },
        {
          text: newChannel.asksForMembers ? intl.string(t.NEXT) : submitText,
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
            label={intl.string(t.CHANNEL_TYPE)}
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
            label={intl.string(isCategory ? t.PRIVATE_CATEGORY : t.PRIVATE_CHANNEL)}
            description={intl.string(
              isCategory
                ? t.CHANNEL_PERMISSIONS_PRIVATE_CATEGORY_DESCRIPTION
                : t.CHANNEL_PERMISSIONS_PRIVATE_CHANNEL_DESCRIPTION_NEW,
            )}
            icon={LockIcon}
            checked={isPrivate}
            onChange={setPrivate}
          />
        )}
      </Stack>
    </Modal>
  );
};

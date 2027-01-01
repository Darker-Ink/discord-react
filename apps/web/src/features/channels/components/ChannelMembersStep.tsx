import { intl, t } from '@discord-react/intl';
import { useMemo } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import { Text, type ModalRenderProps } from 'discord-mana';
import { getChannelTypeIcon } from '@/shared/components/ChannelIcon';
import { AudienceModal, createAudience, type PickableRole } from '@/shared/components/AudienceModal';
import type { Person } from '@/shared/lib/names';
import type { NewChannelState } from '@/features/channels/hooks/useNewChannel';
import { STAGE_MODERATOR, type GuildInfo } from '@/features/channels/lib/permissions';
import { ChannelErrorNotice } from './ChannelErrorNotice';
import styles from './ChannelMembersStep.module.css';

export interface ChannelAudience {
  roles: PickableRole[];
  members: Person[];

  /** Looks up members that aren't loaded yet. */
  onSearchMembers?: (query: string) => void;
}

interface ChannelMembersStepProps extends ModalRenderProps, ChannelAudience {
  newChannel: NewChannelState;
  guild: GuildInfo;

  /** The one making the channel. */
  creatorId: string;

  submitText: string;
  isPending: boolean;
  error?: string;
  onBack: () => void;
}

/** Who can see a private channel, or who moderates a stage. */
export const ChannelMembersStep = ({
  newChannel,
  guild,
  creatorId,
  roles,
  members,
  submitText,
  isPending,
  error,
  onBack,
  ...props
}: ChannelMembersStepProps) => {
  const { type, name, isPrivate, audience, setAudience } = newChannel;
  const isCategory = type === ChannelType.GuildCategory;
  const isStage = type === ChannelType.GuildStageVoice;

  const pickable = useMemo(
    () => createAudience({ guild, creatorId, roles, members, permissions: isStage ? STAGE_MODERATOR : undefined }),
    [guild, creatorId, roles, members, isStage],
  );

  return (
    <AudienceModal
      {...props}
      title={intl.string(isStage ? t.CHANNEL_PERMISSIONS_ADD_MODERATOR_TITLE : t.CHANNEL_PERMISSIONS_ADD_MEMBERS_TITLE)}
      subtitle={{ text: name, leadingIcon: isCategory ? undefined : getChannelTypeIcon(type, { isPrivate }) }}
      audience={pickable}
      selected={audience}
      onChange={setAudience}
      placeholder={intl.string(t.PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_PLACEHOLDER)}
      description={
        isStage && (
          <Text className={styles.description} variant="body-sm/normal">
            {intl.string(t.CHANNEL_PERMISSIONS_MODERATOR_DESCRIPTION)}
          </Text>
        )
      }
      hint={
        <Text className={styles.hint} variant="body-xs/normal">
          {intl.string(t.PRIVATE_CHANNEL_ADD_MEMBERS_MODAL_SUBTITLE)}
        </Text>
      }
      preview={error && <ChannelErrorNotice isUnderList>{error}</ChannelErrorNotice>}
      actions={[
        { text: intl.string(t.BACK), variant: 'secondary', type: 'button', onClick: onBack },
        {
          text: audience.length > 0 ? submitText : intl.string(t.SKIP),
          variant: 'primary',
          type: 'submit',
          autoFocus: false,
          disabled: isPending,
        },
      ]}
    />
  );
};

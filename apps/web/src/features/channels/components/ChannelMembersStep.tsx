import { useMemo } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import { Modal, Stack, Text, type ModalProps } from 'discord-mana';
import { getChannelTypeIcon } from '@/shared/components/ChannelIcon';
import { MemberRolePicker, getPickableMembersAndRoles, type PickableRole } from '@/shared/components/MemberRolePicker';
import type { Person } from '@/shared/lib/userNames';
import type { NewChannelState } from '@/features/channels/hooks/useNewChannel';
import type { GuildInfo } from '@/features/channels/lib/permissions';

export interface ChannelAudience {
  roles: PickableRole[];
  members: Person[];

  /** Looks up members that aren't loaded yet. */
  onSearchMembers?: (query: string) => void;
}

interface ChannelMembersStepProps
  extends Pick<ModalProps, 'transitionState' | 'onClose' | 'dismissable' | 'notice'>, ChannelAudience {
  newChannel: NewChannelState;
  guild: GuildInfo;
  submitText: string;
  isPending: boolean;
  onBack: () => void;
}

/** Who can see a private channel, or who moderates a stage. */
export const ChannelMembersStep = ({
  newChannel,
  guild,
  roles,
  members,
  onSearchMembers,
  submitText,
  isPending,
  onBack,
  ...props
}: ChannelMembersStepProps) => {
  const { type, name, isPrivate, audience, setAudience } = newChannel;
  const isStage = type === ChannelType.GuildStageVoice;
  const items = useMemo(() => getPickableMembersAndRoles(guild, roles, members), [guild, roles, members]);

  return (
    <Modal
      {...props}
      title={isStage ? 'Add Stage moderators' : 'Add members or roles'}
      subtitle={{ text: name, leadingIcon: getChannelTypeIcon(type, { isPrivate }) }}
      actions={[
        { text: 'Back', variant: 'secondary', type: 'button', onClick: onBack },
        {
          text: audience.length > 0 ? submitText : 'Skip',
          variant: 'primary',
          type: 'submit',
          autoFocus: false,
          loading: isPending,
        },
      ]}
    >
      <Stack gap={8}>
        {isStage && (
          <Text variant="body-sm/normal">
            Stage moderators are Speakers who can add and remove other Speakers. They can also start the Stage event.
            Stage moderators don't have to be mods of the server.
          </Text>
        )}

        <MemberRolePicker
          items={items}
          selected={audience}
          onChange={setAudience}
          onSearch={onSearchMembers}
          placeholder="e.g. Moderators, @wumpus"
          notice={<Text variant="body-xs/normal">Add individual members by starting with @, or type a role name</Text>}
        />
      </Stack>
    </Modal>
  );
};

import { useMemo, useState } from 'react';
import { StageIcon, Stack, Text, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { addStageModerators } from '@/features/stages/lib/actions';
import {
  MemberRolePicker,
  getPickableMembersAndRoles,
  type MemberOrRole,
  type PickableRole,
} from '@/shared/components/MemberRolePicker';
import type { ChannelSummary } from '@/shared/lib/channels';
import type { Person } from '@/shared/lib/userNames';

interface StageModeratorsModalProps extends ModalRenderProps {
  guild: { id: string; owner_id: string };
  channel: ChannelSummary;
  roles: PickableRole[];
  members: Person[];

  /** Looks up members that aren't loaded yet. */
  onSearchMembers?: (query: string) => void;
}

/** Lets members and roles decide who speaks in a stage channel. */
export const StageModeratorsModal = ({
  guild,
  channel,
  roles,
  members,
  onSearchMembers,
  ...props
}: StageModeratorsModalProps) => {
  const [selected, setSelected] = useState<MemberOrRole[]>([]);
  const items = useMemo(() => getPickableMembersAndRoles(guild, roles, members), [guild, roles, members]);

  return (
    <FormModal
      {...props}
      title="Add members or roles"
      subtitle={{ text: channel.name ?? '', leadingIcon: StageIcon }}
      submitText="Add"
      canSubmit={selected.length > 0}
      onSubmit={() => addStageModerators(channel, selected)}
    >
      <Stack gap={12}>
        <Text variant="body-sm/normal">
          Stage moderators are Speakers who can add and remove other Speakers. They can also start the Stage event.
          Stage moderators don't have to be mods of the server.
        </Text>

        <MemberRolePicker
          items={items}
          selected={selected}
          onChange={setSelected}
          onSearch={onSearchMembers}
          placeholder="e.g. Moderators, @wumpus"
          notice={<Text variant="body-xs/normal">Add individual members by starting with @, or type a role name</Text>}
        />
      </Stack>
    </FormModal>
  );
};

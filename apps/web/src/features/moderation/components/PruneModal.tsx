import { useState } from 'react';
import type { APIGuild, APIRole } from 'discord-api-types/v10';
import { RadioGroup, SearchableSelect, Stack, Text, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { usePruneEstimate } from '@/features/moderation/hooks/usePruneEstimate';
import { pruneMembers } from '@/features/moderation/lib/actions';
import { pluralize } from '@/shared/lib/pluralize';

const DAY_OPTIONS = [7, 30].map((days) => ({ name: `more than ${days} days ago`, value: days }));

interface PruneModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name'>;

  /** The ones below your own highest role, without @everyone. */
  roles: Pick<APIRole, 'id' | 'name'>[];
}

export const PruneModal = ({ guild, roles, ...props }: PruneModalProps) => {
  const [days, setDays] = useState(DAY_OPTIONS[0].value);
  const [roleIds, setRoleIds] = useState<string[]>([]);
  const memberCount = usePruneEstimate(guild.id, days, roleIds);

  return (
    <FormModal
      {...props}
      title={`Prune Members\u2014${guild.name}`}
      submitText="Prune"
      onSubmit={() => pruneMembers(guild.id, days, roleIds)}
    >
      <Stack gap={16}>
        <RadioGroup label="Last Seen" options={DAY_OPTIONS} value={days} onChange={setDays} />

        <SearchableSelect
          wrapTags
          label="Also include members with these roles"
          selectionMode="multiple"
          maxOptionsVisible={10}
          options={roles.map(({ id, name }) => ({ id, value: id, label: name }))}
          value={roleIds}
          onSelectionChange={setRoleIds}
        />

        <Text variant="body-sm/normal">
          Pruning will kick{' '}
          <strong>{memberCount === undefined ? '[calculating...] members' : pluralize(memberCount, 'member')}</strong>{' '}
          who have not been seen on Discord in <strong>{pluralize(days, 'day')}</strong>{' '}
          {roleIds.length > 0
            ? "and are assigned to just the roles you've selected. Members who are not assigned to any roles are still included."
            : 'and are not assigned to any roles.'}{' '}
          They can rejoin the server using a new invite.
        </Text>
      </Stack>
    </FormModal>
  );
};

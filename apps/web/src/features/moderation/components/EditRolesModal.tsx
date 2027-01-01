import { useState } from 'react';
import { HiddenVisually, Modal, SearchBar, Stack, Tabs, Text, showToast, type ModalRenderProps } from 'discord-mana';
import { showBulkResult } from '@/features/moderation/lib/resultToasts';
import { MAX_ROLES, type RoleAction, type RoleSummary } from '@/features/moderation/lib/roles';
import { isFuzzyMatch } from '@/shared/lib/isFuzzyMatch';
import { pluralize } from '@/shared/lib/pluralize';
import type { Person } from '@/shared/lib/names';
import { client } from '@/shared/lib/client';
import { RoleCheckboxes } from './RoleCheckboxes';
import { SelectedMembers } from './SelectedMembers';

const TEXTS = {
  add: {
    button: 'Add',
    list: 'Roles to add',
    empty: 'There are no roles you can add.',
  },

  remove: {
    button: 'Remove',
    list: 'Roles to remove',
    empty: 'None of the selected members have a role you can remove.',
  },
};

const NOTHING_SELECTED: Record<RoleAction, Set<string>> = { add: new Set(), remove: new Set() };

interface EditRolesModalProps extends ModalRenderProps {
  guildId: string;
  members: { user: Person; roles: string[] }[];

  /** The ones you can give out, from the highest to the lowest. */
  roles: RoleSummary[];
}

export const EditRolesModal = ({ guildId, members, roles, transitionState, onClose }: EditRolesModalProps) => {
  const [action, setAction] = useState<RoleAction>('add');
  const [query, setQuery] = useState('');
  const [hasSwitched, setHasSwitched] = useState(false);
  const [selected, setSelected] = useState(NOTHING_SELECTED);

  const text = TEXTS[action];
  const selectedIds = selected[action];
  const isFull = selectedIds.size >= MAX_ROLES;

  const countHolders = (role: RoleSummary) => members.filter((member) => member.roles.includes(role.id)).length;

  const available = action === 'add' ? roles : roles.filter((role) => countHolders(role) > 0);
  const matches = available.filter((role) => isFuzzyMatch(query, role.name));

  const toggle = (roleId: string) => {
    const next = new Set(selectedIds);

    if (!next.delete(roleId)) {
      next.add(roleId);
    }

    setSelected({ ...selected, [action]: next });
  };

  const switchTo = (next: RoleAction) => {
    setAction(next);
    setHasSwitched(true);
  };

  const save = () => {
    const userIds = members.map((member) => member.user.id);

    showToast({ text: 'Updating roles…' });

    void showBulkResult(client.moderation.editRoles(guildId, userIds, [...selectedIds], action), {
      success: 'Roles updated for',
      failed: 'Role update failed',
    });

    onClose();
  };

  const renderSearch = () => (
    <Stack padding={{ top: 'md' }}>
      {available.length > 0 ? (
        <SearchBar
          autoFocus={!hasSwitched}
          query={query}
          placeholder="Search Roles"
          aria-label="Search Roles"
          onChange={setQuery}
          onClear={() => setQuery('')}
        />
      ) : (
        <Text variant="body-md/normal" color="text-subtle">
          {text.empty}
        </Text>
      )}
    </Stack>
  );

  const renderCount = (role: RoleSummary) => {
    const count = countHolders(role);

    return (
      <>
        <Text tag="span" variant="body-md/normal" color="text-subtle" aria-hidden>
          {`(${count}/${members.length})`}
        </Text>

        <HiddenVisually>{`, ${count} of ${members.length} have it`}</HiddenVisually>
      </>
    );
  };

  return (
    <Modal
      transitionState={transitionState}
      onClose={onClose}
      title={`Edit roles for ${pluralize(members.length, 'member')}`}
      notice={
        isFull
          ? { type: 'info', role: 'status', message: `You can pick up to ${MAX_ROLES} roles at a time` }
          : undefined
      }
      input={
        <Stack gap={16}>
          <SelectedMembers guildId={guildId} users={members.map((member) => member.user)} />

          <Tabs
            aria-label="Role action"
            selectedId={action}
            onChange={switchTo}
            items={[
              { id: 'add', label: 'Add', panel: renderSearch },
              { id: 'remove', label: 'Remove', panel: renderSearch },
            ]}
          />
        </Stack>
      }
      actions={[
        { text: 'Cancel', variant: 'secondary', onClick: onClose },
        {
          text: `${text.button} ${selectedIds.size > 0 ? pluralize(selectedIds.size, 'Role') : 'Roles'}`,
          variant: action === 'add' ? 'primary' : 'critical-primary',
          disabled: selectedIds.size === 0,
          onClick: save,
        },
      ]}
    >
      {available.length > 0 && matches.length === 0 && 'No results found'}

      {matches.length > 0 && (
        <RoleCheckboxes
          label={text.list}
          roles={matches}
          selectedIds={selectedIds}
          isFull={isFull}
          renderCount={action === 'remove' ? renderCount : undefined}
          onToggle={toggle}
        />
      )}
    </Modal>
  );
};

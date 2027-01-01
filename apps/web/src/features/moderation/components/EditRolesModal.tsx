import { MaxCount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { HiddenVisually, Modal, SearchBar, Stack, Tabs, Text, showToast, type ModalRenderProps } from 'discord-mana';
import { showBulkResult } from '@/features/moderation/lib/resultToasts';
import { type RoleAction, type RoleSummary } from '@/features/moderation/lib/roles';
import { isFuzzyMatch } from '@/shared/lib/isFuzzyMatch';
import type { Person } from '@/shared/lib/names';
import { client } from '@/shared/lib/client';
import { RoleCheckboxes } from './RoleCheckboxes';
import { SelectedMembers } from './SelectedMembers';

const TEXTS = {
  add: {
    button: t.MEMBER_SAFETY_BULK_ROLE_ADD_APPLY,
    list: t.MEMBER_SAFETY_BULK_ROLE_ADD_LIST_LABEL,
    empty: t.MEMBER_SAFETY_BULK_ROLE_ADD_EMPTY,
  },

  remove: {
    button: t.MEMBER_SAFETY_BULK_ROLE_REMOVE_APPLY,
    list: t.MEMBER_SAFETY_BULK_ROLE_REMOVE_LIST_LABEL,
    empty: t.MEMBER_SAFETY_BULK_ROLE_REMOVE_EMPTY,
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
  const isFull = selectedIds.size >= MaxCount.ChangedRoles;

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

    showToast({ text: intl.string(t.MEMBER_SAFETY_BULK_ROLE_STARTED_TOAST) });

    void showBulkResult(client.moderation.editRoles(guildId, userIds, [...selectedIds], action), {
      success: t.MEMBER_SAFETY_BULK_ROLE_SUCCESS_TOAST,
      partial: t.MEMBER_SAFETY_BULK_ROLE_PARTIAL_TOAST,
      failed: t.MEMBER_SAFETY_BULK_ROLE_FAILED_TOAST,
    });

    onClose();
  };

  const renderSearch = () => (
    <Stack padding={{ top: 'md' }}>
      {available.length > 0 ? (
        <SearchBar
          autoFocus={!hasSwitched}
          query={query}
          placeholder={intl.string(t.SEARCH_ROLES)}
          aria-label={intl.string(t.SEARCH_ROLES)}
          onChange={setQuery}
          onClear={() => setQuery('')}
        />
      ) : (
        <Text variant="body-md/normal" color="text-subtle">
          {intl.string(text.empty)}
        </Text>
      )}
    </Stack>
  );

  const renderLabelWithCount = (role: RoleSummary) =>
    intl.format(t.MEMBER_SAFETY_BULK_ROLE_REMOVE_LABEL, {
      roleName: role.name,
      held: countHolders(role),
      total: members.length,

      countHook: (count, key) => (
        <Text key={key} tag="span" variant="body-md/normal" color="text-subtle" aria-hidden>
          {count}
        </Text>
      ),

      accessibleCountHook: (count, key) => <HiddenVisually key={key}>{count}</HiddenVisually>,
    });

  const renderRoles = () => {
    if (available.length === 0) {
      return null;
    }

    if (matches.length === 0) {
      return intl.string(t.NO_RESULTS_FOUND);
    }

    return (
      <RoleCheckboxes
        label={intl.string(text.list)}
        roles={matches}
        selectedIds={selectedIds}
        isFull={isFull}
        renderLabel={action === 'remove' ? renderLabelWithCount : undefined}
        onToggle={toggle}
      />
    );
  };

  return (
    <Modal
      transitionState={transitionState}
      onClose={onClose}
      title={intl.formatToPlainString(t.MEMBER_SAFETY_BULK_ROLE_EDIT_TITLE, { count: members.length })}
      notice={
        isFull
          ? {
              type: 'info',
              role: 'status',

              message: intl.formatToPlainString(t.MEMBER_SAFETY_BULK_ROLE_TOO_MANY_ROLES, {
                max: MaxCount.ChangedRoles,
              }),
            }
          : undefined
      }
      input={
        <Stack gap={16}>
          <SelectedMembers guildId={guildId} users={members.map((member) => member.user)} />

          <Tabs
            aria-label={intl.string(t.MEMBER_SAFETY_BULK_ROLE_ACTION_LABEL)}
            selectedId={action}
            onChange={switchTo}
            items={[
              { id: 'add', label: intl.string(t.ADD), panel: renderSearch },
              { id: 'remove', label: intl.string(t.REMOVE), panel: renderSearch },
            ]}
          />
        </Stack>
      }
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', onClick: onClose },
        {
          text: intl.formatToPlainString(text.button, { count: selectedIds.size }),
          variant: action === 'add' ? 'primary' : 'critical-primary',
          disabled: selectedIds.size === 0,
          onClick: save,
        },
      ]}
    >
      {renderRoles()}
    </Modal>
  );
};

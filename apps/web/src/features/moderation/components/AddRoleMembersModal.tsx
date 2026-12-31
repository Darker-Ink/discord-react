import { useState } from 'react';
import type { APIRole } from 'discord-api-types/v10';
import type { ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { addMembersToRole } from '@/features/moderation/lib/actions';
import { MAX_NEW_MEMBERS } from '@/features/moderation/lib/roles';
import { UserPicker } from '@/shared/components/UserPicker';
import type { Person } from '@/shared/lib/userNames';

interface AddRoleMembersModalProps extends ModalRenderProps {
  guildId: string;
  role: Pick<APIRole, 'id' | 'name'>;

  /** Members who don't have the role yet. */
  members: Person[];

  /** For loading more members that match. */
  onSearch?: (query: string) => void;
}

export const AddRoleMembersModal = ({ guildId, role, members, onSearch, ...props }: AddRoleMembersModalProps) => {
  const [selected, setSelected] = useState<Person[]>([]);

  const add = () => {
    const userIds = selected.map((user) => user.id);

    return addMembersToRole(guildId, role.id, userIds);
  };

  return (
    <FormModal
      {...props}
      title="Add members"
      subtitle={
        <>
          Select up to {MAX_NEW_MEMBERS} members to add to role <strong>{role.name}</strong>
        </>
      }
      submitText="Add"
      canSubmit={selected.length > 0}
      onSubmit={add}
    >
      <UserPicker
        people={members}
        label="Members"
        placeholder="Search members"
        limit={MAX_NEW_MEMBERS}
        selected={selected}
        onChange={setSelected}
        onSearch={onSearch}
      />
    </FormModal>
  );
};

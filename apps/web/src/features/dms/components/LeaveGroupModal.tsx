import { useState } from 'react';
import { Checkbox, ConfirmModal, type ModalRenderProps } from 'discord-mana';
import { leaveGroup } from '@/features/dms/lib/actions';
import { getGroupName, type GroupSummary } from '@/features/dms/lib/groups';

interface LeaveGroupModalProps extends ModalRenderProps {
  group: GroupSummary;
}

export const LeaveGroupModal = ({ group, ...modalProps }: LeaveGroupModalProps) => {
  const [isSilent, setIsSilent] = useState(false);
  const name = getGroupName(group);

  return (
    <ConfirmModal
      {...modalProps}
      title={`Leave '${name}'`}
      subtitle={
        <>
          Are you sure you want to leave <strong>{name}</strong>? You won't be able to rejoin this group unless you are
          re-invited.
        </>
      }
      confirmText="Leave Group"
      onConfirm={() => leaveGroup(group.id, isSilent)}
    >
      <Checkbox
        checked={isSilent}
        onChange={setIsSilent}
        label="Leave without notifying other members"
        labelType="secondary"
      />
    </ConfirmModal>
  );
};

import { intl, t } from '@discord-react/intl';
import { useState } from 'react';
import { Checkbox, ConfirmModal, Stack, Text, type ModalRenderProps } from 'discord-mana';
import { closeConversation } from '@/features/dms/lib/closeConversation';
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
      title={group.managed ? intl.formatToPlainString(t.LEAVE_GROUP_DM_MANAGED_TITLE, { name }) : `Leave '${name}'`}
      confirmText="Leave Group"
      onConfirm={() => closeConversation(group.id, { isSilent })}
    >
      <Stack gap={16}>
        <Text variant="body-md/normal">
          {intl.format(group.managed ? t.LEAVE_GROUP_DM_MANAGED_BODY : t.LEAVE_GROUP_DM_BODY, { name })}
        </Text>

        <Checkbox
          checked={isSilent}
          onChange={setIsSilent}
          label={intl.string(t.LEAVE_GROUP_DM_SILENTLY)}
          labelType="secondary"
        />
      </Stack>
    </ConfirmModal>
  );
};

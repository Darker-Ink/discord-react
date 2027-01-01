import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { Checkbox, ConfirmModal, Stack, Text, type ModalRenderProps } from 'discord-mana';
import { closeConversation } from '@/features/dms/lib/closeConversation';
import { getGroupName, type GroupSummary } from '@/features/dms/lib/groups';

interface LeaveGroupModalProps extends ModalRenderProps {
  group: GroupSummary;

  /** Whether it's ticked that nobody is told. */
  isSilent?: boolean;
}

export const LeaveGroupModal = ({ group, isSilent: isSilentAtFirst = false, ...modalProps }: LeaveGroupModalProps) => {
  const [isSilent, setIsSilent] = useState(isSilentAtFirst);
  const name = getGroupName(group);

  return (
    <ConfirmModal
      {...modalProps}
      title={intl.formatToPlainString(group.managed ? t.LEAVE_GROUP_DM_MANAGED_TITLE : t.LEAVE_GROUP_DM_TITLE, {
        name,
      })}
      confirmText={intl.string(t.LEAVE_GROUP_DM)}
      // It closes right away, and nothing says so when leaving fails.
      onConfirm={() => void closeConversation(group.id, { isSilent }).catch(() => {})}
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

import { useState } from 'react';
import { TextArea, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { client } from '@/shared/lib/client';

interface RejectApplicationModalProps extends ModalRenderProps {
  guildId: string;
  requestId: string;
}

export const RejectApplicationModal = ({ guildId, requestId, ...modalProps }: RejectApplicationModalProps) => {
  const [reason, setReason] = useState('');

  return (
    <FormModal
      {...modalProps}
      title="Provide a denial reason to the user (OPTIONAL)"
      submitText="Reject"
      submitVariant="critical-primary"
      onSubmit={() => client.community.answerJoinRequest(guildId, requestId, 'REJECTED', reason.trim() || undefined)}
    >
      <TextArea aria-label="Reason" maxLength={160} value={reason} onChange={setReason} autoFocus />
    </FormModal>
  );
};

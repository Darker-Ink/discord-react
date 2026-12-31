import { useState } from 'react';
import { TextArea, type ModalRenderProps } from 'discord-mana';
import { rejectApplication } from '@/features/guilds/lib/actions';
import { FormModal } from '@/features/modals';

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
      onSubmit={() => rejectApplication(guildId, requestId, reason.trim() || undefined)}
    >
      <TextArea aria-label="Reason" maxLength={160} value={reason} onChange={setReason} autoFocus />
    </FormModal>
  );
};

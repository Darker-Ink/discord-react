import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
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
  const title = intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_DENY_MODAL_TITLE);

  return (
    <FormModal
      {...modalProps}
      title={title}
      submitText={intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_DENY_APPLICATION)}
      submitVariant="critical-primary"
      onSubmit={() => client.community.answerJoinRequest(guildId, requestId, 'REJECTED', reason.trim() || undefined)}
    >
      <TextArea
        aria-label={title}
        maxLength={MaxLength.RejectionReason}
        value={reason}
        onChange={setReason}
        autoFocus
      />
    </FormModal>
  );
};

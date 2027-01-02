import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { ConfirmModal, TextArea, type ModalRenderProps } from 'discord-mana';
import { answerApplication } from '@/features/guilds/lib/answerApplication';

interface RejectApplicationModalProps extends ModalRenderProps {
  guildId: string;
  requestId: string;

  /** It closes either way. */
  onError?: () => void;
}

export const RejectApplicationModal = ({ guildId, requestId, onError, ...modalProps }: RejectApplicationModalProps) => {
  const [reason, setReason] = useState<string>();
  const title = intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_DENY_MODAL_TITLE);

  const reject = async () => {
    try {
      await answerApplication(guildId, requestId, 'REJECTED', reason);
    } catch {
      onError?.();
    }
  };

  return (
    <ConfirmModal
      {...modalProps}
      title={title}
      confirmText={intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_DENY_APPLICATION)}
      onConfirm={reject}
    >
      <TextArea aria-label={title} maxLength={MaxLength.RejectionReason} value={reason} onChange={setReason} />
    </ConfirmModal>
  );
};

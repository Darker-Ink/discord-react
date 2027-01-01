import { intl, t } from '@discord/i18n';
import type { MessageReference } from '@discord/core';
import { Modal, type ModalRenderProps } from 'discord-mana';
import { reportAutomodMistake } from '@/features/message-modals/lib/actions';

interface AutomodMistakeModalProps extends ModalRenderProps {
  guildId: string;

  /** The one that says what AutoMod blocked. */
  alert: MessageReference;
}

export const AutomodMistakeModal = ({ guildId, alert, ...props }: AutomodMistakeModalProps) => {
  const report = () => {
    void reportAutomodMistake(guildId, alert);
    props.onClose();
  };

  return (
    <Modal
      {...props}
      title={intl.string(t.GUILD_AUTOMOD_REPORT_FEEDBACK_MODAL_TITLE)}
      subtitle={intl.string(t.GUILD_AUTOMOD_REPORT_FEEDBACK_MODAL_SUBTITLE)}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', onClick: props.onClose },
        { text: intl.string(t.YES_TEXT), onClick: report },
      ]}
    />
  );
};

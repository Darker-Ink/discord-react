import { intl, t, type PlainMessage } from '@discord/i18n';
import { useState } from 'react';
import { ConfirmModal, RadioGroup, type ModalRenderProps } from 'discord-mana';
import styles from './RsvpModal.module.css';

/** Which events of a series an answer is for. */
type RsvpScope = 'series' | 'occurrence';

interface RsvpModalProps extends ModalRenderProps {
  /** Their answer for the series now. It asks for the opposite. */
  isInterested: boolean;

  onSubmit: (scope: RsvpScope) => void;
}

const OPTIONS: { value: RsvpScope; name: PlainMessage }[] = [
  { value: 'series', name: t.GUILD_SCHEDULED_EVENT_RSVP_PICKER_OPTION_SERIES },
  { value: 'occurrence', name: t.GUILD_SCHEDULED_EVENT_RSVP_PICKER_OPTION_RECURRENCE },
];

export const RsvpModal = ({ isInterested, onSubmit, ...props }: RsvpModalProps) => {
  const [scope, setScope] = useState<RsvpScope>('series');

  return (
    <ConfirmModal
      {...props}
      title={intl.string(
        isInterested
          ? t.GUILD_SCHEDULED_EVENT_RSVP_PICKER_HEADER_UNINTERESTED
          : t.GUILD_SCHEDULED_EVENT_RSVP_PICKER_HEADER_INTERESTED,
      )}
      confirmText={intl.string(t.OK)}
      cancelText={intl.string(t.CANCEL)}
      variant="primary"
      onConfirm={() => onSubmit(scope)}
    >
      <div className={styles.options}>
        <RadioGroup
          options={OPTIONS.map((option) => ({ ...option, name: intl.string(option.name) }))}
          value={scope}
          onChange={setScope}
        />
      </div>
    </ConfirmModal>
  );
};

import { intl, t, type PlainMessage } from '@discord-react/intl';
import { useState } from 'react';
import { RadioGroup, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';

/** Which events of a series an answer is for. */
type RsvpScope = 'series' | 'occurrence';

interface RsvpModalProps extends ModalRenderProps {
  /** Their answer for the series now. It asks for the opposite. */
  isInterested: boolean;

  onSubmit: (scope: RsvpScope) => unknown;
}

const OPTIONS: { value: RsvpScope; name: PlainMessage }[] = [
  { value: 'series', name: t.GUILD_SCHEDULED_EVENT_RSVP_PICKER_OPTION_SERIES },
  { value: 'occurrence', name: t.GUILD_SCHEDULED_EVENT_RSVP_PICKER_OPTION_RECURRENCE },
];

export const RsvpModal = ({ isInterested, onSubmit, ...props }: RsvpModalProps) => {
  const [scope, setScope] = useState<RsvpScope>('series');

  const title = intl.string(
    isInterested
      ? t.GUILD_SCHEDULED_EVENT_RSVP_PICKER_HEADER_UNINTERESTED
      : t.GUILD_SCHEDULED_EVENT_RSVP_PICKER_HEADER_INTERESTED,
  );

  return (
    <FormModal {...props} title={title} submitText={intl.string(t.OK)} onSubmit={() => onSubmit(scope)}>
      <RadioGroup
        aria-label={title}
        options={OPTIONS.map((option) => ({ ...option, name: intl.string(option.name) }))}
        value={scope}
        onChange={setScope}
      />
    </FormModal>
  );
};

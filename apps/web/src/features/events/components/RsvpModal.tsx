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

const OPTIONS: { value: RsvpScope; name: string }[] = [
  { value: 'series', name: 'All events in this series' },
  { value: 'occurrence', name: 'Only this event' },
];

export const RsvpModal = ({ isInterested, onSubmit, ...props }: RsvpModalProps) => {
  const [scope, setScope] = useState<RsvpScope>('series');
  const title = isInterested ? 'I am not interested in...' : 'I am interested in...';

  return (
    <FormModal {...props} title={title} submitText="OK" onSubmit={() => onSubmit(scope)}>
      <RadioGroup aria-label={title} options={OPTIONS} value={scope} onChange={setScope} />
    </FormModal>
  );
};

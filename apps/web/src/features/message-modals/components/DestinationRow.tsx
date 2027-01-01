import {
  getDestinationId,
  getDestinationName,
  getDestinationPlace,
  type Destination,
} from '@/features/message-modals/lib/destinations';
import type { DestinationProblem } from '@/features/message-modals/lib/forwardProblem';
import { PickRow, type PickRowProps } from '@/shared/components/PickRow';
import { DestinationDetails } from './DestinationDetails';
import { DestinationIcon } from './DestinationIcon';

interface DestinationRowProps extends Pick<PickRowProps, 'isSelected' | 'isDisabled' | 'position' | 'onToggle'> {
  destination: Destination;

  /** Why it can't be picked. */
  problem?: DestinationProblem;
}

export const DestinationRow = ({ destination, problem, ...props }: DestinationRowProps) => {
  const label = [getDestinationName(destination), problem?.text ?? getDestinationPlace(destination)]
    .filter(Boolean)
    .join(', ');

  return (
    <PickRow
      {...props}
      id={getDestinationId(destination)}
      label={label}
      icon={<DestinationIcon destination={destination} />}
    >
      <DestinationDetails destination={destination} problem={problem} isDisabled={props.isDisabled} />
    </PickRow>
  );
};

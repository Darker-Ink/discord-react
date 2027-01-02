import type { JoinRequestStatus } from '@discord/core';
import { CircleCheckIcon, CircleXIcon, type IconProps } from 'discord-mana';

interface StatusIconProps {
  status: JoinRequestStatus;
  size: IconProps['size'];
}

/** Nothing for the ones that wait. */
export const StatusIcon = ({ status, size }: StatusIconProps) => {
  switch (status) {
    case 'APPROVED':
      return (
        <CircleCheckIcon
          size={size}
          color="var(--status-positive-background)"
          secondaryColor="var(--status-positive-text)"
        />
      );

    case 'REJECTED':
      return (
        <CircleXIcon
          size={size}
          color="var(--background-base-lower)"
          secondaryColor="var(--interactive-text-default)"
        />
      );

    default:
      return null;
  }
};

import { intl, t } from '@discord-react/intl';
import { useRef } from 'react';
import { IconButton, MoreHorizontalIcon, Popout, type IconButtonProps } from 'discord-mana';
import { EventMenu, type EventMenuProps } from './EventMenu';

interface EventMenuButtonProps extends Omit<EventMenuProps, 'onClose'>, Pick<IconButtonProps, 'variant' | 'size'> {
  label?: string;
}

export const EventMenuButton = ({
  label = intl.string(t.EDIT),
  variant = 'secondary',
  size,
  ...props
}: EventMenuButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    // Clicks in the menu would also reach the card, since React sends them through portals.
    <div ref={ref} onClick={(click) => click.stopPropagation()}>
      <Popout
        targetElementRef={ref}
        position="bottom"
        align="right"
        renderPopout={({ closePopout }) => <EventMenu {...props} onClose={closePopout} />}
      >
        {(triggerProps) => (
          <IconButton {...triggerProps} icon={MoreHorizontalIcon} variant={variant} size={size} aria-label={label} />
        )}
      </Popout>
    </div>
  );
};

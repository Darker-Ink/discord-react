import { intl, t } from '@discord/i18n';
import { IconButton, MoreHorizontalIcon, type IconButtonProps } from 'discord-mana';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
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
  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => <EventMenu {...props} onClose={onClose} />);

  return (
    <>
      <IconButton
        icon={MoreHorizontalIcon}
        variant={variant}
        size={size}
        aria-label={label}
        onClick={openContextMenu}
      />

      {/* Clicks in the menu would also reach the card, since React sends them through portals. */}
      {contextMenu && <div onClick={(click) => click.stopPropagation()}>{contextMenu}</div>}
    </>
  );
};

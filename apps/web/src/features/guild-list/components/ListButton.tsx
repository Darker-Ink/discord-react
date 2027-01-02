import { BlobMask, NavItem, type IconProps } from 'discord-mana';
import type { ComponentType, MouseEventHandler } from 'react';
import { useHover } from '@/features/guild-list/hooks/useHover';
import { useRovingFocus } from '@/features/guild-list/hooks/useRovingFocus';
import { ListItem } from './ListItem';

interface ListButtonProps {
  id: string;
  icon: ComponentType<IconProps<'color'>>;
  label: string;
  isSelected?: boolean;
  onClick: () => void;
  onContextMenu?: MouseEventHandler<HTMLElement>;
}

/** A button under the servers. */
export const ListButton = ({ id, icon: Icon, label, isSelected = false, onClick, onContextMenu }: ListButtonProps) => {
  const [isHovered, hoverProps] = useHover();
  const focusProps = useRovingFocus(id);

  return (
    <ListItem id={id} isSelected={isSelected} isHovered={isHovered} tooltip={label}>
      <BlobMask>
        <NavItem
          {...hoverProps}
          {...focusProps}
          aria-label={label}
          selected={isSelected}
          onClick={onClick}
          onContextMenu={onContextMenu}
        >
          <Icon size="refresh_sm" color="currentColor" />
        </NavItem>
      </BlobMask>
    </ListItem>
  );
};

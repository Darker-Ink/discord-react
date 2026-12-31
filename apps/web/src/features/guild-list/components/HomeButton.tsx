import { BlobMask, ClydeIcon, NavItem } from 'discord-mana';
import { Link } from 'wouter';
import { useHover } from '@/features/guild-list/hooks/useHover';
import { useRovingFocus } from '@/features/guild-list/hooks/useRovingFocus';
import { useChannel } from '@/shared/hooks/useEntities';
import { useLastChannel } from '@/shared/lib/lastChannels';
import { getChannelPath } from '@/shared/lib/routes';
import { ListItem } from './ListItem';

const ID = 'home';
const LABEL = 'Direct Messages';

export const HomeButton = ({ isSelected }: { isSelected: boolean }) => {
  // It can be closed since then.
  const lastChannel = useChannel(useLastChannel(null));
  const [isHovered, hoverProps] = useHover();
  const focusProps = useRovingFocus(ID);

  return (
    <ListItem id={ID} isSelected={isSelected} isHovered={isHovered} tooltip={LABEL}>
      <BlobMask>
        <NavItem
          {...hoverProps}
          {...focusProps}
          tag={Link}
          role="link"
          href={getChannelPath(null, lastChannel?.id)}
          aria-label={LABEL}
          aria-current={isSelected ? 'page' : undefined}
          selected={isSelected}
          ignoreKeyPress
        >
          <ClydeIcon size="md" color="currentColor" />
        </NavItem>
      </BlobMask>
    </ListItem>
  );
};

import { intl, t } from '@discord/i18n';
import { BlobMask, NavItem } from 'discord-mana';
import { Link } from 'wouter';
import { HomeIcon } from '@/features/app-icons';
import { useHover } from '@/features/guild-list/hooks/useHover';
import { useRovingFocus } from '@/features/guild-list/hooks/useRovingFocus';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useFriendRequestCount } from '@/shared/hooks/useFriendRequestCount';
import { useChannel } from '@/shared/hooks/useEntities';
import { useLastChannel } from '@/shared/lib/lastChannels';
import { getChannelPath } from '@/shared/lib/routes';
import { getMentionBadge } from '@/features/guild-list/lib/mentionBadge';
import { ListItem } from './ListItem';

const ID = 'home';

export const HomeButton = ({ isSelected }: { isSelected: boolean }) => {
  // It can be closed since then.
  const lastChannel = useChannel(useLastChannel(null));
  const [isHovered, hoverProps] = useHover();
  const friendRequestCount = useFriendRequestCount();
  const messageRequestCount = useClientStore('privateChannels', ({ requestIds }) => requestIds.length);
  const focusProps = useRovingFocus(ID);
  const label = intl.string(t.DIRECT_MESSAGES);

  return (
    <ListItem id={ID} isSelected={isSelected} isHovered={isHovered} tooltip={label}>
      <BlobMask {...getMentionBadge(friendRequestCount + messageRequestCount)}>
        <NavItem
          {...hoverProps}
          {...focusProps}
          tag={Link}
          role="link"
          href={getChannelPath(null, lastChannel?.id)}
          aria-label={label}
          aria-current={isSelected ? 'page' : undefined}
          selected={isSelected}
          ignoreKeyPress
        >
          <HomeIcon />
        </NavItem>
      </BlobMask>
    </ListItem>
  );
};

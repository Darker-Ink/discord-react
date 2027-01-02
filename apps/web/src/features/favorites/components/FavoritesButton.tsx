import { intl, t } from '@discord/i18n';
import { BlobMask, NavItem, StarIcon } from 'discord-mana';
import { Link } from 'wouter';
import { ListItem } from '@/features/guild-list/components/ListItem';
import { useHover } from '@/features/guild-list/hooks/useHover';
import { getGuildLabel } from '@/features/guild-list/lib/labels';
import { getMentionBadge } from '@/features/guild-list/lib/mentionBadge';
import { useFavoritesUnread } from '@/features/favorites/hooks/useFavoritesUnread';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useRovingFocus } from '@/shared/hooks/useRovingFocus';
import { useLastChannel } from '@/shared/lib/lastChannels';
import { FAVORITES, getChannelPath } from '@/shared/lib/routes';
import { FavoritesMenu } from './FavoritesHeader';

/** The Favorites page in the server list. */
export const FavoritesButton = ({ isSelected }: { isSelected: boolean }) => {
  const lastChannelId = useLastChannel(FAVORITES);
  const unread = useFavoritesUnread();
  const [isHovered, hoverProps] = useHover();
  const focusProps = useRovingFocus(FAVORITES);
  const name = intl.string(t.FAVORITES_GUILD_NAME);
  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => <FavoritesMenu onClose={onClose} />);

  return (
    <>
      <ListItem
        id={FAVORITES}
        isSelected={isSelected}
        isUnread={unread.isUnread}
        isHovered={isHovered}
        mentionCount={unread.mentionCount}
        tooltip={name}
      >
        <BlobMask {...getMentionBadge(unread.mentionCount)}>
          <NavItem
            {...hoverProps}
            {...focusProps}
            tag={Link}
            role="link"
            href={getChannelPath(FAVORITES, lastChannelId)}
            aria-label={getGuildLabel(name, unread)}
            aria-current={isSelected ? 'page' : undefined}
            selected={isSelected}
            ignoreKeyPress
            onContextMenu={openContextMenu}
          >
            <StarIcon size="custom" width={20} height={20} color="currentColor" />
          </NavItem>
        </BlobMask>
      </ListItem>

      {contextMenu}
    </>
  );
};

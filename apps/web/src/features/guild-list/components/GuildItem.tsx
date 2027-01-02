import { BlobMask, getGuildIconURL, NavItem } from 'discord-mana';
import { memo, type KeyboardEvent } from 'react';
import { Link } from 'wouter';
import { useGuildsUnread } from '@/features/guild-list/hooks/useGuildsUnread';
import { useHover } from '@/features/guild-list/hooks/useHover';
import { useRovingFocus } from '@/shared/hooks/useRovingFocus';
import { useDropPlace } from '@/features/guild-list/lib/dragStore';
import { getGuildLabel } from '@/features/guild-list/lib/labels';
import { useVoiceBadge } from '@/features/guild-list/hooks/useVoiceBadge';
import { getCallBadge } from '@/features/guild-list/lib/callBadge';
import { useInvitesPaused } from '@/features/guild-list/hooks/useInvitesPaused';
import { PAUSE_BADGE } from '@/features/guild-list/lib/pauseBadge';
import { getMentionBadge } from '@/features/guild-list/lib/mentionBadge';
import { renderMoveItem } from '@/features/guild-list/lib/renderMoveItem';
import { GuildMenu } from '@/shared/components/GuildMenu';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useGuild } from '@/shared/hooks/useEntities';
import { useLastChannel } from '@/shared/lib/lastChannels';
import { getChannelPath } from '@/shared/lib/routes';
import { FolderPreview } from './FolderPreview';
import { GuildTooltip } from './GuildTooltip';
import { ListItem } from './ListItem';

/** Twice as big as it's shown. */
const ICON_SIZE = 80;

interface GuildItemProps {
  guildId: string;
  isSelected: boolean;

  /** Moves the focus to the folder it's in. */
  onLeave?: () => void;
}

export const GuildItem = memo(({ guildId, isSelected, onLeave }: GuildItemProps) => {
  const guild = useGuild(guildId);
  const lastChannelId = useLastChannel(guildId);
  const unread = useGuildsUnread([guildId]);
  const voiceBadge = useVoiceBadge([guildId]);
  const isPaused = useInvitesPaused(guild);
  const [isHovered, hoverProps] = useHover();
  const focusProps = useRovingFocus(guildId);
  const isDropTarget = useDropPlace(guildId) === 'inside';

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <GuildMenu guildId={guildId} onClose={onClose}>
      {renderMoveItem(guildId)}
    </GuildMenu>
  ));

  // It's down.
  if (!guild) {
    return null;
  }

  const handleKeyDown = ({ key }: KeyboardEvent) => {
    if (key === 'ArrowLeft') {
      onLeave?.();
    }
  };

  return (
    <>
      <ListItem
        id={guildId}
        isMovable
        isSelected={isSelected}
        isUnread={unread.isUnread}
        isHovered={isHovered}
        mentionCount={unread.mentionCount}
        tooltip={<GuildTooltip guild={guild} />}
      >
        <BlobMask
          {...getCallBadge(voiceBadge)}
          {...(isPaused && PAUSE_BADGE)}
          {...getMentionBadge(unread.mentionCount, unread.isLowImportance)}
        >
          {isDropTarget && <FolderPreview guildIds={[guildId]} isSmall />}

          <NavItem
            {...hoverProps}
            hidden={isDropTarget}
            {...focusProps}
            tag={Link}
            role="link"
            href={getChannelPath(guildId, lastChannelId)}
            name={guild.name}
            aria-label={getGuildLabel(guild.name, unread, voiceBadge?.kinds)}
            aria-current={isSelected ? 'page' : undefined}
            icon={getGuildIconURL({ ...guild, size: ICON_SIZE, canAnimate: isHovered })}
            selected={isSelected}
            ignoreKeyPress
            onKeyDown={handleKeyDown}
            onContextMenu={openContextMenu}
          />
        </BlobMask>
      </ListItem>

      {contextMenu}
    </>
  );
});

GuildItem.displayName = 'GuildItem';

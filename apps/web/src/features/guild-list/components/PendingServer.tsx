import { BlobMask, getGuildIconURL, IconBadge, NavItem, XSmallIcon } from 'discord-mana';
import type { KeyboardEvent } from 'react';
import { Link } from 'wouter';
import { useHover } from '@/features/guild-list/hooks/useHover';
import { PendingServerMenu, usePendingServer } from '@/features/pending-servers';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useRovingFocus } from '@/shared/hooks/useRovingFocus';
import { getPendingServerPath } from '@/shared/lib/routes';
import { ListItem } from './ListItem';

/** Twice as big as it's shown. */
const ICON_SIZE = 80;

interface PendingServerProps {
  guildId: string;
  isSelected: boolean;

  /** Moves the focus to the folder. */
  onLeave: () => void;
}

export const PendingServer = ({ guildId, isSelected, onLeave }: PendingServerProps) => {
  const { guild, request } = usePendingServer(guildId);
  const [isHovered, hoverProps] = useHover();
  const focusProps = useRovingFocus(guildId);

  const { openContextMenu, contextMenu } = useContextMenu(
    ({ onClose }) =>
      guild && request && <PendingServerMenu guild={guild} status={request.application_status} onClose={onClose} />,
  );

  if (!guild) {
    return null;
  }

  const handleKeyDown = ({ key }: KeyboardEvent) => {
    if (key === 'ArrowLeft') {
      onLeave();
    }
  };

  return (
    <>
      <ListItem id={guildId} isSelected={isSelected} isHovered={isHovered} tooltip={guild.name}>
        <BlobMask
          lowerBadge={
            request?.application_status === 'REJECTED' ? (
              <IconBadge icon={XSmallIcon} color="var(--red-400)" />
            ) : undefined
          }
        >
          <NavItem
            {...hoverProps}
            {...focusProps}
            tag={Link}
            role="link"
            href={getPendingServerPath(guildId)}
            name={guild.name}
            aria-label={guild.name}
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
};

import type { GuildFolder } from '@discord/core';
import clsx from 'clsx';
import { BlobMask, FocusRing } from 'discord-mana';
import type { KeyboardEvent, Ref } from 'react';
import { useGuildsUnread } from '@/features/guild-list/hooks/useGuildsUnread';
import { useHover } from '@/features/guild-list/hooks/useHover';
import { useRovingFocus } from '@/features/guild-list/hooks/useRovingFocus';
import { useDropPlace } from '@/features/guild-list/lib/dragStore';
import { getFolderName } from '@/features/guild-list/lib/folderNames';
import { getFolderLabel } from '@/features/guild-list/lib/labels';
import { useVoiceBadge } from '@/features/guild-list/hooks/useVoiceBadge';
import { getCallBadge } from '@/features/guild-list/lib/callBadge';
import { getMentionBadge } from '@/features/guild-list/lib/mentionBadge';
import { setFolderOpen } from '@/features/guild-list/lib/openFolders';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import styles from './FolderButton.module.css';
import { FolderIcon } from './FolderIcon';
import { FolderMenu } from './FolderMenu';
import { ListItem } from './ListItem';

interface FolderButtonProps {
  folder: GuildFolder;
  isOpen: boolean;
  isSelected: boolean;

  /** The id of the list it opens. */
  serversId: string;

  buttonRef: Ref<HTMLButtonElement>;
}

export const FolderButton = ({ folder, isOpen, isSelected, serversId, buttonRef }: FolderButtonProps) => {
  const name = useClientStore('guilds', ({ guilds }) => getFolderName(folder, guilds));
  const { isUnread, mentionCount, isLowImportance } = useGuildsUnread(folder.guildIds);
  const voiceBadge = useVoiceBadge(folder.guildIds);
  const [isHovered, hoverProps] = useHover();
  const focusProps = useRovingFocus(folder.id);
  const isDropTarget = useDropPlace(folder.id) === 'inside';
  const { openContextMenu, contextMenu } = useContextMenu((props) => <FolderMenu folder={folder} {...props} />);

  // An open folder's servers have their own badges.
  const shownMentions = isOpen ? 0 : mentionCount;
  const toggle = () => setFolderOpen(folder.id, !isOpen);

  const handleKeyDown = ({ key }: KeyboardEvent) => {
    if (key === (isOpen ? 'ArrowLeft' : 'ArrowRight')) {
      toggle();
    }
  };

  return (
    <>
      <ListItem
        id={folder.id}
        isMovable
        isOpen={isOpen}
        isSelected={isSelected}
        isUnread={isUnread}
        isHovered={isHovered}
        mentionCount={shownMentions}
        tooltip={name}
      >
        <FocusRing>
          <button
            {...hoverProps}
            {...focusProps}
            ref={buttonRef}
            type="button"
            draggable
            className={clsx(styles.button, isDropTarget && !isOpen && styles.dropTarget)}
            aria-label={getFolderLabel(name, mentionCount)}
            aria-expanded={isOpen}
            aria-controls={isOpen ? serversId : undefined}
            onClick={toggle}
            onKeyDown={handleKeyDown}
            onContextMenu={openContextMenu}
          >
            <BlobMask
              isFolder
              {...getCallBadge(isOpen ? null : voiceBadge)}
              {...getMentionBadge(shownMentions, isLowImportance)}
            >
              <FolderIcon guildIds={folder.guildIds} isOpen={isOpen} isAnimated={isHovered} />
            </BlobMask>
          </button>
        </FocusRing>
      </ListItem>

      {contextMenu}
    </>
  );
};

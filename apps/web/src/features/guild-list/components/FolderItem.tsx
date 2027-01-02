import type { GuildFolder } from '@discord/core';
import clsx from 'clsx';
import { int2hex } from 'discord-mana';
import { memo, useCallback, useId, useRef, type CSSProperties } from 'react';
import { useDropPlace } from '@/features/guild-list/lib/dragStore';
import { useIsFolderOpen } from '@/features/guild-list/lib/openFolders';
import { FolderButton } from './FolderButton';
import styles from './FolderItem.module.css';
import { FolderServers } from './FolderServers';
import { GuildItem } from './GuildItem';

interface FolderItemProps {
  folder: GuildFolder;

  /** The open server, when it's in this folder. */
  selectedGuildId: string | null;
}

export const FolderItem = memo(({ folder, selectedGuildId }: FolderItemProps) => {
  const isOpen = useIsFolderOpen(folder.id);
  const isDropTarget = useDropPlace(folder.id) === 'inside';
  const serversId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const focusButton = useCallback(() => buttonRef.current?.focus(), []);
  const color = folder.color === null ? undefined : int2hex(folder.color);

  return (
    <div
      className={clsx(styles.folder, isOpen && styles.open, isDropTarget && styles.dropTarget)}
      style={{ '--folder-color': color } as CSSProperties}
    >
      <FolderButton
        folder={folder}
        isOpen={isOpen}
        isSelected={!isOpen && selectedGuildId !== null}
        serversId={serversId}
        buttonRef={buttonRef}
      />

      <FolderServers
        id={serversId}
        name={folder.name || undefined}
        guildIds={folder.guildIds}
        isOpen={isOpen}
        renderServer={(guildId) => (
          <GuildItem guildId={guildId} isSelected={guildId === selectedGuildId} onLeave={focusButton} />
        )}
      />
    </div>
  );
});

FolderItem.displayName = 'FolderItem';

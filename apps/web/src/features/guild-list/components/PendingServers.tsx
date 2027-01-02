import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { FocusRing, HourglassIcon } from 'discord-mana';
import { useCallback, useId, useRef, useState, type KeyboardEvent } from 'react';
import { useRoute } from 'wouter';
import { useHover } from '@/features/guild-list/hooks/useHover';
import { usePendingServers } from '@/features/pending-servers';
import { useRovingFocus } from '@/shared/hooks/useRovingFocus';
import { PENDING_SERVER_ROUTE } from '@/shared/lib/routes';
import buttonStyles from './FolderButton.module.css';
import folderStyles from './FolderItem.module.css';
import { FolderServers } from './FolderServers';
import { ListItem } from './ListItem';
import { PendingServer } from './PendingServer';
import styles from './PendingServers.module.css';

const FOLDER_ID = 'pending-servers';

const PendingFolder = ({ guildIds, selectedId }: { guildIds: string[]; selectedId: string | null }) => {
  const [isToggled, setIsToggled] = useState(selectedId !== null);
  const [lastSelectedId, setLastSelectedId] = useState(selectedId);
  const [isHovered, hoverProps] = useHover();
  const focusProps = useRovingFocus(FOLDER_ID);
  const serversId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const focusButton = useCallback(() => buttonRef.current?.focus(), []);
  const name = intl.string(t.MEMBER_VERIFICATION_FOLDER_NAME);

  // Going to one of its servers opens it.
  if (selectedId !== lastSelectedId) {
    setLastSelectedId(selectedId);
    setIsToggled(isToggled || selectedId !== null);
  }

  const toggle = () => setIsToggled(!isToggled);

  const handleKeyDown = ({ key }: KeyboardEvent) => {
    if (key === (isToggled ? 'ArrowLeft' : 'ArrowRight')) {
      toggle();
    }
  };

  return (
    <div className={clsx(folderStyles.folder, isToggled ? folderStyles.open : styles.closed)}>
      <ListItem
        id={FOLDER_ID}
        isOpen={isToggled}
        isSelected={!isToggled && selectedId !== null}
        isHovered={isHovered}
        tooltip={name}
      >
        <FocusRing>
          <button
            {...hoverProps}
            {...focusProps}
            ref={buttonRef}
            type="button"
            className={buttonStyles.button}
            aria-label={name}
            aria-expanded={isToggled}
            aria-controls={isToggled ? serversId : undefined}
            onClick={toggle}
            onKeyDown={handleKeyDown}
          >
            <div className={styles.icon}>
              <HourglassIcon size="sm" color="currentColor" />
            </div>
          </button>
        </FocusRing>
      </ListItem>

      <FolderServers
        id={serversId}
        name={name}
        guildIds={guildIds}
        isOpen={isToggled}
        renderServer={(guildId) => (
          <PendingServer guildId={guildId} isSelected={guildId === selectedId} onLeave={focusButton} />
        )}
      />
    </div>
  );
};

/** The servers that the user applied to, in a folder of their own. */
export const PendingServers = () => {
  const guildIds = usePendingServers();
  const [, params] = useRoute<{ guildId: string }>(PENDING_SERVER_ROUTE);
  const openId = params?.guildId ?? null;

  return (
    guildIds.length > 0 && (
      <PendingFolder guildIds={guildIds} selectedId={openId && guildIds.includes(openId) ? openId : null} />
    )
  );
};

import type { Channel, Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, Markdown, Text, type ASTNode, type RenderMessageMarkdown } from 'discord-mana';
import { useCallback, useState, type MouseEvent } from 'react';
import { StaticMessage } from '@/features/messages';
import { getMenuTarget, type MenuTarget } from '@/features/messages/lib/getMenuTarget';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { SearchResultMenu } from './SearchResultMenu';
import styles from './SearchResult.module.css';

interface SearchResultProps {
  message: Message;
  channel: Channel;

  /** Marks what was searched for. */
  highlight: ((nodes: ASTNode[]) => ASTNode[]) | undefined;

  onJump: () => void;
}

/** These do something else when they're clicked. */
const CONTROLS = 'a, button, [role="button"], img:not([aria-hidden="true"])';

const isForControl = ({ target, currentTarget }: MouseEvent) => {
  const control = target instanceof Element ? target.closest(CONTROLS) : null;

  return control !== null && control !== currentTarget && currentTarget.contains(control);
};

export const SearchResult = ({ message, channel, highlight, onJump }: SearchResultProps) => {
  const [menuTarget, setMenuTarget] = useState<MenuTarget>();

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => {
    return menuTarget && <SearchResultMenu message={message} channel={channel} target={menuTarget} onClose={onClose} />;
  });

  // Masked links show their address here, like in Discord.
  const renderMarkdown: RenderMessageMarkdown = useCallback(
    (text, { messageId, channelId }) => (
      <Markdown content={text} context={{ messageId, channelId, allowLinks: false }} transform={highlight} />
    ),
    [highlight],
  );

  const handleClick = (event: MouseEvent) => {
    const hasSelection = window.getSelection()?.isCollapsed === false;

    if (!hasSelection && !isForControl(event)) {
      onJump();
    }
  };

  const handleContextMenu = (event: MouseEvent<HTMLElement>) => {
    if (event.target instanceof Element && event.currentTarget.contains(event.target)) {
      setMenuTarget(getMenuTarget(event.target));
      openContextMenu(event);
    }
  };

  return (
    <>
      <li className={styles.item}>
        <div className={styles.card} onClick={handleClick} onContextMenu={handleContextMenu}>
          <StaticMessage message={message} hasReactions renderMarkdown={renderMarkdown} />
        </div>

        <Clickable className={styles.jump} onClick={onJump}>
          <Text variant="body-xs/medium" color="currentColor">
            {intl.string(t.JUMP)}
          </Text>
        </Clickable>
      </li>

      {contextMenu}
    </>
  );
};

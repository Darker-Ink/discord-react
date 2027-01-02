import type { Guild } from '@discord/core';
import { animated, useTransition } from '@react-spring/web';
import { AccessibilityPreferencesContext } from 'discord-mana';
import { useContext } from 'react';
import { showModViewInfo, type ModView } from '@/features/mod-view/lib/modViews';
import { useEscapeTarget } from '@/shared/hooks/useEscapeTarget';
import { InfoPage } from './info/InfoPage';
import { LogPage } from './log/LogPage';
import { MessagesPage } from './messages/MessagesPage';
import styles from './ModViewPages.module.css';
import { PermissionsPage } from './permissions/PermissionsPage';

/** Between two pages that slide, in pixels. */
const GAP = 12;

interface ModViewPagesProps {
  guild: Guild;
  view: ModView;
  onReload: () => Promise<unknown>;
  onClose: () => void;
}

/** The overview, and the pages that slide over it. */
export const ModViewPages = ({ guild, view: { userId, page }, onReload, onClose }: ModViewPagesProps) => {
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const isInfo = page.type === 'info';
  const goBack = () => showModViewInfo(guild.id);

  useEscapeTarget(isInfo ? onClose : goBack);

  const transitions = useTransition(page, {
    keys: ({ type }) => type,
    initial: { away: 0 },
    from: { away: 1 },
    enter: { away: 0 },
    leave: { away: 1 },
  });

  const renderPage = (shown: ModView['page']) => {
    switch (shown.type) {
      case 'info':
        return <InfoPage guild={guild} userId={userId} onReload={onReload} onClose={onClose} />;

      case 'messages':
        return <MessagesPage guildId={guild.id} filters={shown.filters} onBack={goBack} />;

      case 'permissions':
        return <PermissionsPage guild={guild} userId={userId} onBack={goBack} />;

      case 'log':
        return <LogPage guild={guild} userId={userId} onBack={goBack} />;
    }
  };

  return (
    <div className={styles.pages}>
      {transitions(({ away }, shown) => {
        // The overview is always on the left of the others.
        const side = shown.type === 'info' ? -1 : 1;

        return (
          <animated.div
            className={styles.page}
            style={
              reducedMotion.enabled
                ? { opacity: away.to((value) => 1 - value) }
                : { left: away.to((value) => `calc(${side * 100 * value}% + ${side * GAP * value}px)`) }
            }
          >
            {renderPage(shown)}
          </animated.div>
        );
      })}
    </div>
  );
};

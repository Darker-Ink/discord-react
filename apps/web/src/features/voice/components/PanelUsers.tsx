import { ME, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { IconButton, MinusIcon, PlusSmallIcon, ScrollerThin, Tooltip } from 'discord-mana';
import { useState } from 'react';
import { useVisibleCount } from '@/features/voice/hooks/useVisibleCount';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { PanelUser } from './PanelUser';
import styles from './PanelUsers.module.css';

const AVATAR = { size: 24, gap: 4 };

/** The others in the channel, for who turned it on with a right click on the channel's name. */
export const PanelUsers = ({ channel }: { channel: Channel }) => {
  const [isExpanded, setExpanded] = useState(false);
  const userId = useClientStore('ownVoice', (voice) => voice.userId);

  const participants = useClientStore('voiceParticipants', ({ participants: byGuild }) => {
    return byGuild[channel.guild_id ?? ME]?.[channel.id];
  });

  const { ref, count } = useVisibleCount(AVATAR);
  const states = (participants ?? []).map(({ state }) => state).filter((state) => state.user_id !== userId);
  const hasMore = states.length > count;
  const label = intl.string(isExpanded ? t.VOICE_PANEL_HIDE_EXTRAS : t.VOICE_PANEL_SHOW_EXTRAS);

  if (states.length === 0) {
    return null;
  }

  return (
    <ScrollerThin className={styles.scroller} fade>
      <div
        ref={ref}
        className={clsx(styles.users, !isExpanded && styles.collapsed)}
        role="group"
        aria-label={intl.string(t.VOICE_PANEL_USERS_A11Y_LABEL)}
      >
        {(hasMore && !isExpanded ? states.slice(0, Math.max(1, count - 1)) : states).map((state) => (
          <PanelUser key={state.user_id} channel={channel} state={state} />
        ))}

        {hasMore && (
          <Tooltip text={label} ariaHidden>
            <IconButton
              aria-label={label}
              icon={() => (isExpanded ? <MinusIcon size="md" /> : <PlusSmallIcon size="md" />)}
              variant="icon-only"
              size="sm"
              onClick={() => setExpanded(!isExpanded)}
            />
          </Tooltip>
        )}
      </div>
    </ScrollerThin>
  );
};

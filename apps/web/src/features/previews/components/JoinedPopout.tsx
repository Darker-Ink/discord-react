import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Popout } from 'discord-mana';
import { useEffect, useRef, type ReactNode } from 'react';
import { useStore } from 'zustand';
import joined from '@/features/previews/assets/joined.svg';
import { endGreeting, joinedStore } from '@/features/previews/lib/joined';
import { PreviewPopout } from './PreviewPopout';

interface JoinedPopoutProps {
  guild: Guild;

  /** The input. */
  children: ReactNode;
}

/** Greets someone who just joined after looking around. */
export const JoinedPopout = ({ guild, children }: JoinedPopoutProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const isShown = useStore(joinedStore, ({ guildId }) => guildId === guild.id);

  useEffect(() => endGreeting, [guild.id]);

  return (
    <Popout
      targetElementRef={ref}
      shouldShow={isShown}
      onRequestClose={endGreeting}
      position="top"
      align="left"
      renderPopout={() => (
        <PreviewPopout
          image={joined}
          title={intl.format(t.LURKER_MODE_POPOUT_SUCCESS_HEADER, { guild: guild.name })}
          text={intl.string(t.LURKER_MODE_POPOUT_SUCCESS_BODY)}
        >
          <Button variant="primary" text={intl.string(t.LURKER_MODE_POPOUT_SUCCESS_BUTTON)} onClick={endGreeting} />
        </PreviewPopout>
      )}
    >
      {() => <div ref={ref}>{children}</div>}
    </Popout>
  );
};

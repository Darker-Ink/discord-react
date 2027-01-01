import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, Menu, MenuItem, MoreVerticalIcon, Popout } from 'discord-mana';
import { useRef } from 'react';
import { useCall } from '@/features/call/hooks/useCall';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { HeldPopout } from './HeldPopout';

interface SwitchStreamButtonProps {
  channel: Channel;

  /** What's in the small window now. */
  shownId: string | undefined;
}

/** Chooses another screen for the small window, when the user watches several. */
export const SwitchStreamButton = ({ channel, shownId }: SwitchStreamButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { participants } = useCall(channel.id);
  const ownId = useClientStore('ownVoice', ({ userId }) => userId);

  const watchedCount = useClientStore('streams', ({ streams }) => {
    return Object.values(streams).filter((stream) => stream.channelId === channel.id && stream.ownerId !== ownId)
      .length;
  });

  const streams = participants.filter((participant) => participant.kind === 'stream');
  const others = streams.filter(({ id, isOpen }) => isOpen && id !== shownId);

  return (
    watchedCount > 1 && (
      <Popout
        targetElementRef={ref}
        position="bottom"
        renderPopout={({ closePopout }) => (
          <HeldPopout>
            <Menu navId="pip-menu" aria-label={intl.string(t.MORE_OPTIONS)} onClose={closePopout} onSelect={undefined}>
              {others.map(({ id, name }) => (
                <MenuItem
                  key={id}
                  id={id}
                  label={intl.formatToPlainString(t.SWITCH_PIP_TO_USER_STREAM, { username: name })}
                  action={() => client.voice.setFocus(channel.id, id)}
                />
              ))}
            </Menu>
          </HeldPopout>
        )}
      >
        {({ onClick }) => (
          <Clickable innerRef={ref} aria-label={intl.string(t.MORE_OPTIONS)} onClick={onClick}>
            <MoreVerticalIcon size="md" color="var(--white)" />
          </Clickable>
        )}
      </Popout>
    )
  );
};

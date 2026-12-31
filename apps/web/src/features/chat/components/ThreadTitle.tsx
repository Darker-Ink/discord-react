import type { Channel } from '@discord-react/core';
import { HeaderBar } from 'discord-mana';
import { useLocation } from 'wouter';
import { useChannel } from '@/shared/hooks/useEntities';
import { getChannelPath } from '@/shared/lib/routes';
import { ChannelTypeIcon } from './ChannelTypeIcon';

/** The channel that the thread is in goes first. */
export const ThreadTitle = ({ channel: thread }: { channel: Channel }) => {
  const parent = useChannel(thread.parent_id);
  const [, navigate] = useLocation();

  return (
    <>
      {parent && (
        <>
          <ChannelTypeIcon channel={parent} />

          <HeaderBar.Title muted level={2} onClick={() => navigate(getChannelPath(parent.guild_id, parent.id))}>
            {parent.name}
          </HeaderBar.Title>

          <HeaderBar.Caret />
        </>
      )}

      <ChannelTypeIcon channel={thread} />
      <HeaderBar.Title>{thread.name}</HeaderBar.Title>
    </>
  );
};

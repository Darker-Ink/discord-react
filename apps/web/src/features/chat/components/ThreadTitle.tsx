import type { Channel } from '@discord/core';
import { HeaderBar } from 'discord-mana';
import { useLocation } from 'wouter';
import { useIsPost } from '@/shared/hooks/useIsPost';
import { useChannel } from '@/shared/hooks/useEntities';
import { getNearestPath } from '@/shared/lib/routes';
import { ChannelTypeIcon } from './ChannelTypeIcon';

/** The channel that the thread is in goes first. */
export const ThreadTitle = ({ channel: thread }: { channel: Channel }) => {
  const parent = useChannel(thread.parent_id);
  const isPost = useIsPost(thread);
  const [, navigate] = useLocation();

  return (
    <>
      {parent && (
        <>
          <ChannelTypeIcon channel={parent} />

          <HeaderBar.Title muted level={2} onClick={() => navigate(getNearestPath(parent.guild_id, parent.id))}>
            {parent.name}
          </HeaderBar.Title>

          <HeaderBar.Caret />
        </>
      )}

      {!isPost && <ChannelTypeIcon channel={thread} />}
      <HeaderBar.Title>{thread.name}</HeaderBar.Title>
    </>
  );
};

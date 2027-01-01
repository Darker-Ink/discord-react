import { isThread } from '@discord-react/core';
import { ChannelMenu, ThreadMenu } from '@/features/channel-list';
import { PrivateChannelMenu, UserMenu } from '@/features/user-menu';
import { GuildMenu } from '@/shared/components/GuildMenu';
import type { ContextMenuProps } from '@/shared/hooks/useContextMenu';
import { useChannel, useGuild } from '@/shared/hooks/useEntities';
import type { QuickSwitcherResult } from '@/features/account/lib/quickSwitcher/types';

interface MenuProps {
  result: QuickSwitcherResult;
  onClose: () => void;
}

const ChannelResultMenu = ({ result: { id }, onClose }: MenuProps) => {
  const channel = useChannel(id);
  const guild = useGuild(channel?.guild_id);

  if (!channel) {
    return null;
  }

  if (!guild) {
    return <PrivateChannelMenu channelId={id} onClose={onClose} />;
  }

  return isThread(channel) ? (
    <ThreadMenu thread={channel} onClose={onClose} />
  ) : (
    <ChannelMenu channel={channel} guild={guild} onClose={onClose} />
  );
};

/** The same menu as in the lists. Parts of the app and links have none. */
const QuickSwitcherMenu = ({ result, onClose }: MenuProps) => {
  if (result.type === 'page' || result.type === 'link') {
    return null;
  }

  switch (result.type) {
    case 'user':
      return <UserMenu userId={result.id} guildId={null} onClose={onClose} />;

    case 'guild':
      return <GuildMenu guildId={result.id} onClose={onClose} />;

    default:
      return <ChannelResultMenu result={result} onClose={onClose} />;
  }
};

export const renderQuickSwitcherMenu = (result: QuickSwitcherResult, props: ContextMenuProps) => (
  <QuickSwitcherMenu result={result} {...props} />
);

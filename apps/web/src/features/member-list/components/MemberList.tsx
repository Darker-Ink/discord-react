import { ChannelType, isThread, type Channel } from '@discord-react/core';
import { MessageActionsContext, type MessageActions } from 'discord-mana';
import { ProfilePopout } from '@/features/user-profile';
import { ResolversProvider } from '@/shared/components/ResolversProvider';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useChannel, useGuild } from '@/shared/hooks/useEntities';
import { useResolvers } from '@/shared/hooks/useResolvers';
import { GroupMembers } from './GroupMembers';
import { GuildMembers } from './GuildMembers';
import styles from './MemberList.module.css';

const ACTIONS: MessageActions = {
  openLink: (url) => window.open(url, '_blank', 'noopener,noreferrer'),
  renderUserPopout: (target) => <ProfilePopout {...target} />,
};

const OpenMemberList = ({ channel }: { channel: Channel }) => {
  const parent = useChannel(channel.parent_id);
  const guild = useGuild(channel.guild_id);
  const name = useChannelName(channel);
  const resolvers = useResolvers(channel.guild_id);
  const source = isThread(channel) ? parent : channel;

  return (
    <aside className={styles.container} aria-label={`Members list for ${name}`}>
      <ResolversProvider resolvers={resolvers}>
        <MessageActionsContext.Provider value={ACTIONS}>
          {guild && source ? <GuildMembers guild={guild} channel={source} /> : <GroupMembers channel={channel} />}
        </MessageActionsContext.Provider>
      </ResolversProvider>
    </aside>
  );
};

/** The people in a server's channel or a group DM, next to its messages. */
export const MemberList = ({ channelId }: { channelId: string }) => {
  const channel = useChannel(channelId);

  return channel && channel.type !== ChannelType.DM ? <OpenMemberList channel={channel} /> : null;
};

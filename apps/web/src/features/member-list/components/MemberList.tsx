import { ChannelType, isThread, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MessageActionsContext, type MessageActions } from 'discord-mana';
import { useMemo } from 'react';
import { LINK_ACTIONS } from '@/features/links';
import { PROFILE_POPOUT } from '@/features/user-profile';
import { ResolversProvider } from '@/shared/components/ResolversProvider';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useChannel, useGuild } from '@/shared/hooks/useEntities';
import { useResolvers } from '@/shared/hooks/useResolvers';
import { GroupMembers } from './GroupMembers';
import { GuildMembers } from './GuildMembers';
import styles from './MemberList.module.css';
import { ThreadMembers } from './ThreadMembers';

const Members = ({ channel }: { channel: Channel }) => {
  const parent = useChannel(channel.parent_id);
  const guild = useGuild(channel.guild_id);

  if (!guild) {
    return <GroupMembers channel={channel} />;
  }

  if (!isThread(channel)) {
    return <GuildMembers guild={guild} channel={channel} />;
  }

  // These have no list of their own.
  if (channel.type === ChannelType.AnnouncementThread) {
    return parent && <GuildMembers guild={guild} channel={parent} />;
  }

  return <ThreadMembers guild={guild} thread={channel} />;
};

const OpenMemberList = ({ channel }: { channel: Channel }) => {
  const name = useChannelName(channel);
  const resolvers = useResolvers(channel.guild_id);

  // Not outside, because these files and this one import each other.
  const actions = useMemo<MessageActions>(() => ({ ...LINK_ACTIONS, ...PROFILE_POPOUT }), []);

  return (
    <aside
      className={styles.container}
      aria-label={channel.guild_id && intl.formatToPlainString(t.MEMBERS_LIST_LANDMARK_LABEL, { channel: name })}
    >
      <ResolversProvider resolvers={resolvers}>
        <MessageActionsContext.Provider value={actions}>
          <Members channel={channel} />
        </MessageActionsContext.Provider>
      </ResolversProvider>
    </aside>
  );
};

/** Discord doesn't keep who's in a thread after it was archived. */
const hasMemberList = ({ type, thread_metadata: thread }: Channel) => {
  return type !== ChannelType.DM && (type === ChannelType.AnnouncementThread || !thread?.archived);
};

/** The people in a server's channel, a thread or a group DM, next to its messages. */
export const MemberList = ({ channelId }: { channelId: string }) => {
  const channel = useChannel(channelId);

  return channel && hasMemberList(channel) ? <OpenMemberList channel={channel} /> : null;
};

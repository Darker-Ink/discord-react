import { ChannelType, isPrivateChannel, isRestricted, isThread, Permissions, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChannelWelcome, Markdown, Text, ThreadLockIcon, ThreadWelcome } from 'discord-mana';
import { channelModals } from '@/features/channels';
import { openChannelSettings } from '@/features/channel-settings';
import { useIsDefaultChannel } from '@/features/messages/hooks/useIsDefaultChannel';
import { useGuild, useUser } from '@/shared/hooks/useEntities';
import { useIsPost } from '@/shared/hooks/useIsPost';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { ChannelAudience } from './ChannelAudience';
import { PostStart } from './PostStart';
import { PrivateChannelStart } from './PrivateChannelStart';
import { ServerStart } from './ServerStart';
import { ThreadOwner } from './ThreadOwner';
import styles from './ChannelStart.module.css';

const ThreadStart = ({ channel }: { channel: Channel }) => {
  const owner = useUser(channel.owner_id);

  return (
    <ThreadWelcome
      channel={channel}
      icon={channel.type === ChannelType.PrivateThread ? ThreadLockIcon : undefined}
      startedBy={owner && <ThreadOwner user={owner} guildId={channel.guild_id} />}
    />
  );
};

/** Shown in place of the start, because messages from before this visit may exist. */
const NoHistoryStart = ({ name }: { name: string }) => (
  <Text tag="div" variant="body-md/normal" className={styles.noHistory}>
    {intl.format(t.BEGINNING_CHANNEL_NO_HISTORY, { channelName: name })}
  </Text>
);

const ServerChannelStart = ({ channel }: { channel: Channel }) => {
  const guild = useGuild(channel.guild_id);
  const isDefault = useIsDefaultChannel(channel);
  const { can } = usePermissions(channel.id);

  if (!guild) {
    return null;
  }

  if (!can(Permissions.ReadMessageHistory)) {
    return <NoHistoryStart name={channel.name ?? ''} />;
  }

  if (isDefault) {
    return <ServerStart guild={guild} />;
  }

  const isPrivate = can(Permissions.ManageRoles) && isRestricted(guild, channel);

  return (
    <ChannelWelcome
      channel={channel}
      isPrivate={isPrivate}
      members={isPrivate && <ChannelAudience channel={channel} guild={guild} />}
      onEditChannel={isPrivate || can(Permissions.ManageChannels) ? () => openChannelSettings(channel.id) : undefined}
      onAddMembers={() => void channelModals.addMembers.open({ channel, guild })}
      renderTopic={(topic) => <Markdown content={topic} preset="message" />}
    />
  );
};

/** Above the first message of a channel. */
export const ChannelStart = ({ channel }: { channel: Channel }) => {
  const isPost = useIsPost(channel);

  if (isPrivateChannel(channel)) {
    return <PrivateChannelStart channel={channel} />;
  }

  if (isPost) {
    return <PostStart post={channel} />;
  }

  if (isThread(channel)) {
    return <ThreadStart channel={channel} />;
  }

  return <ServerChannelStart channel={channel} />;
};

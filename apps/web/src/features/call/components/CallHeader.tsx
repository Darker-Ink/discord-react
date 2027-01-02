import { ChannelType, isPrivateChannel, type CallStream, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AtIcon, HeaderBar, type HeaderBarIconProps } from 'discord-mana';
import type { ReactNode } from 'react';
import { CallVerifiedIcon } from '@/features/voice';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useGuild } from '@/shared/hooks/useEntities';
import { getChannelIcon } from '@/shared/lib/channelIcon';
import { CallEvent } from './CallEvent';
import { ChannelStatus } from './ChannelStatus';
import styles from './CallHeader.module.css';
import { FocusedStreamer } from './FocusedStreamer';

interface CallHeaderProps {
  channel: Channel;
  isInCall: boolean;

  /** The large one, if it's a shared screen. */
  stream: CallStream | null;

  toolbar: ReactNode;
}

/** The name of a voice channel over its call, with its status under it. */
export const CallHeader = ({ channel, isInCall, stream, toolbar }: CallHeaderProps) => {
  const guild = useGuild(channel.guild_id);
  const name = useChannelName(channel);

  return (
    <HeaderBar
      transparent
      className={styles.header}
      innerClassName={styles.content}
      toolbarClassName={styles.toolbar}
      toolbar={toolbar}
      childrenBottom={isInCall && <ChannelStatus channel={channel} />}
    >
      <HeaderBar.Title wrapperClassName={styles.title}>
        {guild && (
          <HeaderBar.ChannelIcon
            icon={getChannelIcon(channel, guild, false).Icon as HeaderBarIconProps['icon']}
            aria-label={intl.string(t.VOICE_CHANNEL)}
          />
        )}

        {isPrivateChannel(channel) && (
          <HeaderBar.ChannelIcon
            icon={AtIcon as HeaderBarIconProps['icon']}
            aria-label={intl.string(channel.type === ChannelType.DM ? t.DIRECT_MESSAGE : t.GROUP_DM)}
          />
        )}

        {name}
        <CallVerifiedIcon channel={channel} />
      </HeaderBar.Title>

      {stream ? <FocusedStreamer stream={stream} channel={channel} /> : <CallEvent channelId={channel.id} />}
    </HeaderBar>
  );
};

import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, Markdown, PencilIcon, Text, Tooltip } from 'discord-mana';
import type { ReactNode } from 'react';
import { channelModals } from '@/features/channels';
import { canSetStatus, type VoiceSubtitle } from '@/features/channel-list/lib/voiceSubtitle';
import styles from './VoiceSubtitleLine.module.css';

interface VoiceSubtitleLineProps {
  channel: Channel;
  subtitle: VoiceSubtitle;
  isConnected: boolean;

  /** The mouse is on the channel. */
  isHovered: boolean;
}

interface LineProps {
  tooltip: ReactNode;
  children: ReactNode;
}

const Line = ({ tooltip, children }: LineProps) => (
  <Tooltip __unsupportedReactNodeAsText={tooltip} overflowOnly delay={500} ariaHidden>
    <Text className={styles.text} variant="body-xs/medium" color="none">
      {children}
    </Text>
  </Tooltip>
);

/** What a voice channel or stage is about, under its name. Who's in there may change it with a click. */
export const VoiceSubtitleLine = ({ channel, subtitle, isConnected, isHovered }: VoiceSubtitleLineProps) => {
  if (subtitle.type === 'topic') {
    return <Line tooltip={subtitle.text}>{subtitle.text}</Line>;
  }

  const status = subtitle.type === 'status' ? subtitle.text : undefined;

  const canChange = isConnected && canSetStatus(channel.id);

  if (subtitle.type === 'event' && !(canChange && isHovered)) {
    return <Line tooltip={subtitle.text}>{subtitle.text}</Line>;
  }

  const content = status ? (
    <Markdown content={status} preset="voiceChannelStatus" context={{ channelId: channel.id }} inline />
  ) : (
    intl.string(t.VOICE_CHANNEL_SET_STATUS)
  );

  if (!canChange) {
    return <Line tooltip={content}>{content}</Line>;
  }

  return (
    <Clickable
      className={styles.button}
      onClick={(event) => {
        event.stopPropagation();
        void channelModals.voiceStatus.open({ channel, status });
      }}
    >
      <Line tooltip={content}>{content}</Line>
      {!status && <PencilIcon className={styles.pencil} size="xxs" color="currentColor" />}
    </Clickable>
  );
};

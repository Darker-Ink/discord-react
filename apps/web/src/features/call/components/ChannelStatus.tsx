import { type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, Markdown, Text, Tooltip } from 'discord-mana';
import { useCanSetStatus } from '@/features/call/hooks/useCanSetStatus';
import { channelModals } from '@/features/channels';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './ChannelStatus.module.css';

const TOOLTIP_DELAY = 500;

/** What people in a voice channel are up to, in their own words. */
export const ChannelStatus = ({ channel }: { channel: Channel }) => {
  const canChange = useCanSetStatus(channel);

  const status = useClientStore('voiceChannels', ({ info }) => {
    return info[channel.guild_id ?? '']?.[channel.id]?.status;
  });

  return status ? (
    <div className={styles.status}>
      <Tooltip
        text={intl.string(t.VOICE_CHANNEL_SET_STATUS)}
        position="bottom"
        delay={TOOLTIP_DELAY}
        shouldShow={canChange}
      >
        <Clickable
          className={clsx(styles.button, canChange && styles.editable)}
          onClick={canChange ? () => void channelModals.voiceStatus.open({ channel }) : undefined}
        >
          <Text className={styles.text} variant="body-xs/normal" color="currentColor" tag="span">
            <Markdown content={status} preset="voiceChannelStatus" />
          </Text>
        </Clickable>
      </Tooltip>
    </div>
  ) : null;
};

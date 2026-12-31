import { useEffect, useRef } from 'react';
import clsx from 'clsx';
import { Card, Checkbox, HiddenVisually, Text, XSmallIcon } from 'discord-mana';
import type { NotificationSettingsState } from '@/features/guilds/hooks/useNotificationSettings';
import {
  createChannelLevelChange,
  getChannelLevel,
  getChannelOverride,
  isMuted,
  type NotificationLevel,
} from '@/features/guilds/lib/notificationSettings';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import type { ChannelSummary } from '@/shared/lib/channels';
import styles from './ChannelOverrideRow.module.css';
import rowStyles from './OverrideRow.module.css';

const LEVEL_LABELS: Record<NotificationLevel, string> = {
  all: 'All messages',
  mentionsAndUnreads: '@mentions + Unreads',
  mentions: 'Only @mentions',
  nothing: 'Nothing',
};

interface ChannelOverrideRowProps extends NotificationSettingsState {
  channel: ChannelSummary;

  /** Shown under the name. */
  details: string;

  levels: NotificationLevel[];
  hasUnreadSettings: boolean;

  /** Scrolls to the row and lights it up. */
  isNew: boolean;

  onRemove: () => void;
}

export const ChannelOverrideRow = ({
  channel,
  details,
  levels,
  hasUnreadSettings,
  isNew,
  onRemove,
  settings,
  updateChannel,
}: ChannelOverrideRowProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const override = getChannelOverride(settings, channel.id);
  const isGuildMuted = isMuted(settings);
  const channelLevel = getChannelLevel(settings, channel.id, hasUnreadSettings);

  useEffect(() => {
    if (isNew) {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [isNew]);

  return (
    <Card ref={ref} outline role="row" className={clsx(rowStyles.row, styles.row, isNew && styles.new)}>
      <div className={styles.channel} role="cell">
        <ChannelIcon channel={channel} className={styles.icon} size="refresh_sm" />

        <div className={styles.names}>
          <Text variant="body-md/semibold" color="text-strong" lineClamp={1}>
            {channel.name}
          </Text>

          <Text variant="body-xs/normal" color="text-muted" lineClamp={1}>
            {details}
          </Text>
        </div>
      </div>

      {levels.map((level) => {
        const labelId = `${channel.id}-${level}`;

        return (
          <div key={level} role="cell" className={clsx(rowStyles.option, isGuildMuted && styles.disabled)}>
            <HiddenVisually id={labelId}>{`${LEVEL_LABELS[level]} for ${channel.name}`}</HiddenVisually>

            <Checkbox
              labeledBy={labelId}
              checked={!isGuildMuted && channelLevel === level}
              disabled={isGuildMuted}
              onChange={() => updateChannel(channel.id, createChannelLevelChange(level, override, hasUnreadSettings))}
            />
          </div>
        );
      })}

      <div role="cell" className={rowStyles.option}>
        <HiddenVisually id={`${channel.id}-mute`}>{`Mute ${channel.name}`}</HiddenVisually>

        <Checkbox
          labeledBy={`${channel.id}-mute`}
          checked={isMuted(override)}
          onChange={(muted) => updateChannel(channel.id, { muted, mute_config: null })}
        />
      </div>

      <div role="cell" className={styles.removeCell}>
        <button
          type="button"
          className={styles.remove}
          aria-label={`Remove notification override for ${channel.name}`}
          onClick={onRemove}
        >
          <XSmallIcon size="xs" color="currentColor" />
        </button>
      </div>
    </Card>
  );
};

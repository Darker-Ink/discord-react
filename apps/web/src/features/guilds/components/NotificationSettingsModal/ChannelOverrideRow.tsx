import { intl, t } from '@discord-react/intl';
import { useEffect, useRef, useState } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import clsx from 'clsx';
import { Card, CircleXIcon, Clickable, Text, tokens } from 'discord-mana';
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
import { LabeledCheckbox } from './LabeledCheckbox';

/** The channels that can show as unread without notifying. */
const TYPES_WITH_UNREADS: ChannelType[] = [
  ChannelType.GuildText,
  ChannelType.GuildCategory,
  ChannelType.GuildForum,
  ChannelType.GuildAnnouncement,
];

const HIGHLIGHT_TIME = 1000;

const LEVEL_LABELS = {
  all: t.CHANNEL_NOTIFICATION_OVERRIDE_ALL_LABEL,
  mentionsAndUnreads: t.CHANNEL_NOTIFICATION_OVERRIDE_HYBRID_LABEL,
  mentions: t.CHANNEL_NOTIFICATION_OVERRIDE_MENTIONS_LABEL,
  nothing: t.CHANNEL_NOTIFICATION_OVERRIDE_NOTHING_LABEL,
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
  const [isHighlighted, setIsHighlighted] = useState(isNew);
  const override = getChannelOverride(settings, channel.id);
  const isGuildMuted = isMuted(settings);
  const channelName = channel.name ?? '';
  const channelLevel = getChannelLevel(settings, channel.id, hasUnreadSettings);

  useEffect(() => {
    if (!isNew) {
      return;
    }

    ref.current?.scrollIntoView({ behavior: 'smooth' });

    const timeout = setTimeout(() => setIsHighlighted(false), HIGHLIGHT_TIME);

    return () => clearTimeout(timeout);
  }, [isNew]);

  return (
    <Card ref={ref} outline role="row" className={clsx(styles.row, isHighlighted && styles.new)}>
      <div className={styles.channel} role="cell">
        <ChannelIcon channel={channel} className={styles.icon} color={tokens.colors.INTERACTIVE_ICON_DEFAULT} />

        <div className={styles.names}>
          <Text variant="body-md/semibold" color="text-strong" lineClamp={1}>
            {channel.name}
          </Text>

          <Text className={styles.details} variant="body-xs/normal" lineClamp={1}>
            {details}
          </Text>
        </div>
      </div>

      <div className={styles.options} role="presentation">
        {levels.map((level) => (
          <div key={level} role="cell" className={clsx(styles.option, isGuildMuted && styles.disabled)}>
            {(level !== 'mentionsAndUnreads' || TYPES_WITH_UNREADS.includes(channel.type)) && (
              <LabeledCheckbox
                label={intl.formatToPlainString(LEVEL_LABELS[level], { channelName })}
                checked={!isGuildMuted && channelLevel === level}
                disabled={isGuildMuted}
                onChange={() => updateChannel(channel.id, createChannelLevelChange(level, override, hasUnreadSettings))}
              />
            )}
          </div>
        ))}

        <div role="cell" className={styles.mute}>
          <LabeledCheckbox
            label={intl.formatToPlainString(t.CHANNEL_NOTIFICATION_OVERRIDE_MUTE_LABEL, { channelName })}
            checked={isMuted(override)}
            onChange={(muted) =>
              updateChannel(channel.id, { muted, message_notifications: override.message_notifications })
            }
          />
        </div>
      </div>

      <div role="cell">
        <Clickable
          className={styles.remove}
          aria-label={intl.formatToPlainString(t.NOTIFICATION_SETTINGS_REMOVE_CHANNEL_OVERRIDE_ARIA_LABEL, {
            name: channelName,
          })}
          onClick={onRemove}
        >
          <CircleXIcon size="xs" color="currentColor" />
        </Clickable>
      </div>
    </Card>
  );
};

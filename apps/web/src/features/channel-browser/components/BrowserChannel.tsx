import { isForum, isVocal, type Channel, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Badge, Button, Checkbox, Clickable, Text, Tooltip } from 'discord-mana';
import type { KeyboardEvent, SyntheticEvent } from 'react';
import { useLocation } from 'wouter';
import { ChannelMenu } from '@/features/channel-list';
import { clickVoiceChannel } from '@/features/voice';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './BrowserChannel.module.css';
import { ChannelDetails } from './ChannelDetails';

interface BrowserChannelProps {
  channel: Channel;
  guild: Guild;
  isFollowed: boolean;

  /** Its whole category is followed, so it can't be left out. */
  isLocked: boolean;

  isNew: boolean;
  onToggle: () => void;
}

const getOpenLabel = (channel: Channel) => {
  if (isVocal(channel)) {
    return intl.string(t.JOIN);
  }

  return intl.string(isForum(channel) ? t.OPEN : t.CHANNEL_BROWSER_VIEW);
};

/** A channel that the user can follow. */
export const BrowserChannel = ({ channel, guild, isFollowed, isLocked, isNew, onToggle }: BrowserChannelProps) => {
  const [, navigate] = useLocation();

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <ChannelMenu channel={channel} guild={guild} onClose={onClose} />
  ));

  const open = (event: SyntheticEvent) => {
    event.stopPropagation();

    if (isVocal(channel)) {
      void clickVoiceChannel(channel, { openChannelId: null, hasMentions: false });
    } else {
      navigate(getChannelPath(guild.id, channel.id));
    }
  };

  // The row is a button too, and would be pressed with it.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      open(event);
    }
  };

  return (
    <>
      <Tooltip text={isLocked ? intl.string(t.CHANNEL_BROWSER_DISABLED_BY_CATEGORY) : null} delay={500}>
        <Clickable
          className={clsx(styles.channel, isLocked && styles.locked)}
          onClick={isLocked ? undefined : onToggle}
          onContextMenu={openContextMenu}
        >
          <div className={styles.info}>
            <div className={styles.name}>
              <ChannelIcon
                channel={channel}
                rulesChannelId={guild.rules_channel_id}
                size="xs"
                className={styles.icon}
              />

              <Text variant="body-md/medium" color={isLocked ? 'text-muted' : 'text-default'} lineClamp={1}>
                {channel.name}
              </Text>

              {isNew && (
                <div className={styles.badge}>
                  <Badge type="new" variant="primary" />
                </div>
              )}
            </div>

            <ChannelDetails channel={channel} />
          </div>

          <div className={styles.actions}>
            <div className={styles.open}>
              <Button
                size="sm"
                variant="overlay-primary"
                text={getOpenLabel(channel)}
                onClick={open}
                onKeyDown={onKeyDown}
              />
            </div>

            <Checkbox displayOnly usageVariant="indicator" checked={isFollowed} disabled={isLocked} />
          </div>
        </Clickable>
      </Tooltip>

      {contextMenu}
    </>
  );
};

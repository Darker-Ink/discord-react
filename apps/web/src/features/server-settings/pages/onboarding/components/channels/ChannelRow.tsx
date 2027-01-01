import type { Channel, Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { PermissionFlagsBits } from 'discord-api-types/v10';
import { clsx } from 'clsx';
import { Button, Checkbox, Clickable, LockIcon, Text, Tooltip } from 'discord-mana';
import { ChannelMenu } from '@/features/channel-list';
import { canEveryone, isPublic } from '@/features/server-settings/pages/onboarding/lib/channelCoverage';
import { clickDefaultChannel } from '@/features/server-settings/pages/onboarding/lib/clickDefaultChannel';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { isVocal } from '@/shared/lib/channels';
import styles from './DefaultChannelRow.module.css';

interface ChannelRowProps {
  guild: Guild;
  channel: Channel;
  isPicked: boolean;

  /** Its whole category is picked, so it can't be left out. */
  isLocked: boolean;

  isPopular: boolean;
  isFirst: boolean;
  isLast: boolean;
}

const getTooltip = (guild: Guild, channel: Channel, isLocked: boolean) => {
  if (isLocked) {
    return intl.string(t.CHANNEL_BROWSER_DISABLED_BY_CATEGORY);
  }

  if (!canEveryone(guild, channel, PermissionFlagsBits.ViewChannel)) {
    return intl.string(t.DEFAULT_CHANNELS_DISABLED_PRIVATE);
  }

  if (guild.rules_channel_id === channel.id) {
    return intl.string(t.DEFAULT_CHANNELS_RULES_NOT_RECOMMENDED);
  }

  return isVocal(channel.type) ? intl.string(t.DEFAULT_CHANNELS_VOICE_STAYS_AVAILABLE) : null;
};

export const ChannelRow = ({ guild, channel, isPicked, isLocked, isPopular, isFirst, isLast }: ChannelRowProps) => {
  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <ChannelMenu channel={channel} guild={guild} onClose={onClose} />
  ));

  return (
    <>
      <Tooltip text={getTooltip(guild, channel, isLocked)} delay={500} position="top">
        <Clickable
          className={clsx(styles.channel, isFirst && styles.first, isLast && styles.last, isLocked && styles.locked)}
          onClick={isLocked ? undefined : () => clickDefaultChannel(guild, channel)}
          onContextMenu={openContextMenu}
        >
          <div className={styles.name}>
            <ChannelIcon channel={channel} rulesChannelId={guild.rules_channel_id} size="xs" className={styles.icon} />

            <Text variant="body-md/medium" color={isLocked ? 'text-muted' : 'text-default'} lineClamp={1}>
              {channel.name}
            </Text>

            {isPopular && (
              <>
                <span className={styles.dot} />

                <Text className={styles.popular} variant="body-xs/medium" color="text-brand">
                  {intl.string(t.CHANNEL_POPULAR)}
                </Text>
              </>
            )}
          </div>

          <div className={styles.action}>
            {isPublic(guild, channel) ? (
              <Checkbox displayOnly usageVariant="indicator" checked={isPicked} disabled={isLocked} />
            ) : (
              <Button size="sm" variant="secondary" icon={LockIcon} text={intl.string(t.UNLOCK)} onClick={() => {}} />
            )}
          </div>
        </Clickable>
      </Tooltip>

      {!isLast && <div className={styles.separator} />}
      {contextMenu}
    </>
  );
};

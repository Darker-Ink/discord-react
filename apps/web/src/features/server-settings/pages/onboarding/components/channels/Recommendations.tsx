import type { Channel, Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, LockIcon, Markdown, Text } from 'discord-mana';
import { useState } from 'react';
import { useDefaultChannels } from '@/features/server-settings/pages/onboarding/hooks/useDefaultChannels';
import { usePopularChannels } from '@/features/server-settings/pages/onboarding/hooks/usePopularChannels';
import { useSavedOnboarding } from '@/features/server-settings/pages/onboarding/hooks/useSavedOnboarding';
import { isPublic } from '@/features/server-settings/pages/onboarding/lib/channelCoverage';
import { clickDefaultChannel } from '@/features/server-settings/pages/onboarding/lib/clickDefaultChannel';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { ResolversProvider } from '@/shared/components/ResolversProvider';
import { useResolvers } from '@/shared/hooks/useResolvers';
import { DismissButton } from './DismissButton';
import styles from './Recommendations.module.css';

const Recommendation = ({ guild, channel }: { guild: Guild; channel: Channel }) => {
  const isOpen = isPublic(guild, channel);

  return (
    <div className={styles.channel}>
      <div className={styles.info}>
        <div className={styles.name}>
          <ChannelIcon channel={channel} rulesChannelId={guild.rules_channel_id} size="xs" className={styles.icon} />

          <Text variant="body-md/medium" color="text-default" lineClamp={1}>
            {channel.name}
          </Text>
        </div>

        {channel.topic && (
          <Text className={styles.topic} variant="body-xs/normal">
            <Markdown content={channel.topic} context={{ channelId: channel.id }} />
          </Text>
        )}
      </div>

      <Button
        size="sm"
        variant={isOpen ? 'primary' : 'secondary'}
        icon={isOpen ? undefined : LockIcon}
        text={intl.string(isOpen ? t.ADD : t.UNLOCK)}
        onClick={() => clickDefaultChannel(guild, channel)}
      />
    </div>
  );
};

/** The channels that the members read most and that aren't picked yet. */
export const Recommendations = ({ guild }: { guild: Guild }) => {
  const [isDismissed, setDismissed] = useState(false);
  const ids = useDefaultChannels(guild.id);
  const resolvers = useResolvers(guild.id);

  const channels = usePopularChannels(guild, useSavedOnboarding(guild.id).enabled).filter(({ id }) => !ids.has(id));

  if (isDismissed || channels.length === 0) {
    return null;
  }

  return (
    <ResolversProvider resolvers={resolvers}>
      <div>
        <Text variant="body-md/medium" color="text-strong">
          {intl.string(t.CHANNEL_RECOMMENDED)}
        </Text>

        <div className={styles.header}>
          <Text variant="body-xs/normal" color="text-muted">
            {intl.string(t.GUILD_ONBOARDING_DEFAULT_CHANNELS_RECOMMENDED_DESCRIPTION)}
          </Text>

          <DismissButton
            label={t.GUILD_ONBOARDING_DEFAULT_CHANNELS_RECOMMENDED_DISMISS_ALL}
            onClick={() => setDismissed(true)}
          />
        </div>

        <div className={styles.channels}>
          {channels.map((channel) => (
            <Recommendation key={channel.id} guild={guild} channel={channel} />
          ))}
        </div>

        <div className={styles.separator} />
      </div>
    </ResolversProvider>
  );
};

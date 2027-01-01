import { MaxCount, type Channel, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Text } from 'discord-mana';
import { useStore } from 'zustand';
import { useGuideDraft } from '@/features/server-settings/pages/onboarding/hooks/useGuideDraft';
import { useTextChannels } from '@/features/server-settings/pages/onboarding/hooks/useTextChannels';
import { dismissedResources } from '@/features/server-settings/pages/onboarding/lib/dismissedResources';
import { addResource } from '@/features/server-settings/pages/onboarding/lib/guideActions';
import { canHaveResource } from '@/features/server-settings/pages/onboarding/lib/resourceChannels';
import { DismissButton } from '@/features/server-settings/pages/onboarding/components/channels/DismissButton';
import { getChannelIcon } from '@/shared/lib/channelIcon';
import styles from './ResourceSuggestions.module.css';

const MAX_SUGGESTIONS = 5;
const NONE: string[] = [];

const Suggestion = ({ guild, channel }: { guild: Guild; channel: Channel }) => {
  const { Icon } = getChannelIcon(channel, guild, false);
  const channelName = channel.name ?? '';

  return (
    <div className={styles.channel}>
      <Icon className={styles.icon} size="custom" width={16} height={16} color="currentColor" />

      <Text className={styles.name} variant="body-sm/normal">
        {channelName}
      </Text>

      <Button
        size="sm"
        text={intl.string(t.ADD)}
        aria-label={intl.formatToPlainString(t.GUILD_SETTINGS_ONBOARDING_ADD_CHANNEL_AS_RESOURCE, { channelName })}
        onClick={() => addResource(guild.id, channel)}
      />
    </div>
  );
};

/** Channels that everyone can read and nobody can write in. */
export const ResourceSuggestions = ({ guild }: { guild: Guild }) => {
  const { resource_channels: resources } = useGuideDraft(guild.id);
  const dismissedIds = useStore(dismissedResources, (state) => state.byGuild[guild.id] ?? NONE);
  const usedIds = [...resources.map(({ channel_id: id }) => id), ...dismissedIds, guild.rules_channel_id];

  const channels = useTextChannels(guild.id)
    .filter((channel) => canHaveResource(guild, channel) && !usedIds.includes(channel.id))
    .slice(0, MAX_SUGGESTIONS);

  if (channels.length === 0 || resources.length >= MaxCount.GuideResources) {
    return null;
  }

  const dismiss = () => {
    dismissedResources.setState(({ byGuild }) => ({
      byGuild: { ...byGuild, [guild.id]: [...dismissedIds, ...channels.map(({ id }) => id)] },
    }));
  };

  return (
    <>
      <div className={styles.suggestions}>
        <Text variant="body-md/semibold">{intl.string(t.RECOMMENDED)}</Text>

        <div className={styles.header}>
          <Text variant="body-xs/medium" color="text-muted">
            {intl.string(t.GUILD_SETTINGS_ONBOARDING_SUGGESTED_RESOURCES_EXPLAINER)}
          </Text>

          <DismissButton label={t.GUILD_SETTINGS_ONBOARDING_SUGGESTED_RESOURCES_DISMISS} onClick={dismiss} />
        </div>

        <div className={styles.channels}>
          {channels.map((channel) => (
            <Suggestion key={channel.id} guild={guild} channel={channel} />
          ))}
        </div>
      </div>

      <div className={styles.separator} />
    </>
  );
};

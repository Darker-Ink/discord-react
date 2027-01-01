import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { WebhookType, type APIWebhook } from 'discord-api-types/v10';
import { Text } from 'discord-mana';
import { useManageableChannels } from '@/features/server-settings/pages/integrations/hooks/useManageableChannels';
import { useIntegrationsView } from '@/features/server-settings/pages/integrations/lib/integrationsView';
import { getFormattedChannelName } from '@/shared/lib/channelNames';
import { FollowedCard } from './FollowedCard';
import { WebhookCard } from './WebhookCard';
import styles from './WebhookList.module.css';

const groupByChannel = (webhooks: APIWebhook[], channels: Channel[]) => {
  return channels
    .map((channel) => ({ channel, webhooks: webhooks.filter(({ channel_id: id }) => id === channel.id) }))
    .filter((group) => group.webhooks.length > 0)
    .sort((a, b) => (a.channel.name ?? '').localeCompare(b.channel.name ?? ''));
};

interface WebhookListProps {
  guildId: string;
  webhooks: APIWebhook[];
}

/** Webhooks and followed channels, by the channel they post to. */
export const WebhookList = ({ guildId, webhooks }: WebhookListProps) => {
  const channels = useManageableChannels(guildId);
  const { editedId, newWebhookId } = useIntegrationsView();

  return groupByChannel(webhooks, channels).map((group) => (
    <div key={group.channel.id}>
      <Text variant="body-md/medium" className={styles.title}>
        {intl.format(t.INTEGRATIONS_CHANNEL_FOLLOWING_SECTION, {
          channelHook: () => (
            <span key="channel" className={styles.channel}>
              {getFormattedChannelName(group.channel)}
            </span>
          ),
        })}
      </Text>

      {group.webhooks.map((webhook) => {
        const Card = webhook.type === WebhookType.ChannelFollower ? FollowedCard : WebhookCard;

        return (
          <Card
            key={webhook.id}
            guildId={guildId}
            webhook={webhook}
            channels={channels}
            isOpen={webhook.id === editedId}
            isNew={webhook.id === newWebhookId}
          />
        );
      })}
    </div>
  ));
};

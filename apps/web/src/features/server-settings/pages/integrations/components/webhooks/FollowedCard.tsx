import { intl, t } from '@discord/i18n';
import { AnnouncementsIcon, Divider, Select, Stack, TextButton, TextInput } from 'discord-mana';
import type { IntegrationDetail } from '@/features/server-settings/pages/integrations/components/IntegrationInfo';
import { useWebhookForm } from '@/features/server-settings/pages/integrations/hooks/useWebhookForm';
import { unfollowChannel } from '@/features/server-settings/pages/integrations/lib/webhookActions';
import {
  getWebhookPicture,
  MAX_WEBHOOK_NAME_LENGTH,
  toChannelOptions,
  type WebhookCardProps,
} from '@/features/server-settings/pages/integrations/lib/webhookCard';
import { IntegrationCard } from './IntegrationCard';
import styles from './FollowedCard.module.css';

const FollowedForm = ({ guildId, webhook, channels }: WebhookCardProps) => {
  const { values, errors, change } = useWebhookForm(webhook);

  return (
    <Stack gap={24}>
      <Stack direction="horizontal" gap={16}>
        <TextInput
          label={intl.string(t.INTEGRATIONS_FOLLOWED_CHANNEL_NAME)}
          value={values.name}
          maxLength={MAX_WEBHOOK_NAME_LENGTH}
          error={errors.name}
          onChange={(name) => change({ name })}
        />

        <Select
          label={intl.string(t.INTEGRATIONS_FOLLOWED_CHANNEL_DEST_CHANNEL)}
          selectionMode="single"
          fullWidth
          options={toChannelOptions(channels)}
          value={values.channel_id}
          onSelectionChange={(channelId) => channelId && change({ channel_id: channelId })}
        />
      </Stack>

      <Divider />

      <TextButton
        variant="critical"
        text={intl.string(t.INTEGRATIONS_FOLLOWED_CHANNEL_DELETE)}
        onClick={() => void unfollowChannel.open({ guildId, webhook })}
      />
    </Stack>
  );
};

const getSource = ({ source_channel: channel, source_guild: guild }: WebhookCardProps['webhook']) => {
  if (!channel || !guild) {
    return [];
  }

  const source: IntegrationDetail[] = [
    { icon: AnnouncementsIcon, text: channel.name },
    {
      text: (
        <span className={styles.source}>
          {intl.format(t.INTEGRATIONS_FOLLOWED_CHANNEL_GUILD_SOURCE, {
            guildHook: () => (
              <span key="server" className={styles.server}>
                {guild.name}
              </span>
            ),
          })}
        </span>
      ),
    },
  ];

  return source;
};

/** A channel of another server whose announcements are posted here. */
export const FollowedCard = (props: WebhookCardProps) => {
  const { webhook, isOpen } = props;

  return (
    <IntegrationCard
      id={webhook.id}
      isOpen={isOpen}
      isSpacious
      name={webhook.name ?? ''}
      image={getWebhookPicture(webhook, webhook.avatar)}
      details={getSource(webhook)}
    >
      <FollowedForm {...props} />
    </IntegrationCard>
  );
};

import { getSnowflakeTime } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { APIWebhook } from 'discord-api-types/v10';
import { Button, ClockIcon, Divider, SearchableSelect, Text, TextInput, Tooltip } from 'discord-mana';
import { useEffect, useState } from 'react';
import { useWebhookForm } from '@/features/server-settings/pages/integrations/hooks/useWebhookForm';
import { deleteWebhook } from '@/features/server-settings/pages/integrations/lib/webhookActions';
import {
  getWebhookPicture,
  MAX_WEBHOOK_NAME_LENGTH,
  toChannelOptions,
  type WebhookCardProps,
} from '@/features/server-settings/pages/integrations/lib/webhookCard';
import { client } from '@/shared/lib/client';
import { getUserTag } from '@/shared/lib/names';
import { IntegrationCard } from './IntegrationCard';
import { WebhookAvatar } from './WebhookAvatar';
import styles from './WebhookCard.module.css';

const COPIED_DURATION = 1000;

const getCreatedText = ({ id, user }: APIWebhook) => {
  const timestamp = getSnowflakeTime(id);

  return user
    ? intl.formatToPlainString(t.INTEGRATION_CREATED_USER_DATE, { timestamp, user: getUserTag(user) })
    : intl.formatToPlainString(t.INTEGRATION_CREATED_DATE, { timestamp });
};

const CopyUrlButton = ({ webhook: { id, token } }: { webhook: APIWebhook }) => {
  const [copyCount, setCopyCount] = useState(0);
  const isCopied = copyCount > 0;

  useEffect(() => {
    const timeout = setTimeout(() => setCopyCount(0), COPIED_DURATION);

    return () => clearTimeout(timeout);
  }, [copyCount]);

  const copy = () => {
    void navigator.clipboard.writeText(`${client.endpoints.api}/webhooks/${id}/${token}`);
    setCopyCount((count) => count + 1);
  };

  return (
    <Tooltip
      text={intl.string(t.INTEGRATIONS_WEBHOOK_COPIED_URL)}
      shouldShow={isCopied}
      hideOnClick={false}
      forceOpen={isCopied}
    >
      <Button
        variant="secondary"
        size="sm"
        text={intl.string(t.INTEGRATIONS_WEBHOOK_COPY_URL)}
        disabled={!token}
        onClick={copy}
      />
    </Tooltip>
  );
};

const WebhookForm = ({ guildId, webhook, channels }: WebhookCardProps) => {
  const { values, errors, change } = useWebhookForm(webhook);

  return (
    <div className={styles.form}>
      <div>
        <WebhookAvatar
          image={getWebhookPicture(webhook, values.avatar)}
          canRemove={values.avatar !== null}
          onChange={(avatar) => change({ avatar })}
        />

        {errors.avatar && (
          <Text variant="body-sm/normal" color="text-feedback-critical">
            {errors.avatar}
          </Text>
        )}
      </div>

      <div className={styles.fields}>
        <div className={styles.row}>
          <TextInput
            label={intl.string(t.WEBHOOK_FORM_NAME)}
            value={values.name}
            maxLength={MAX_WEBHOOK_NAME_LENGTH}
            error={errors.name}
            onChange={(name) => change({ name })}
          />

          <SearchableSelect
            label={intl.string(t.CHANNEL)}
            placeholder={intl.string(t.CHANNEL_SELECT)}
            selectionMode="single"
            options={toChannelOptions(channels)}
            value={values.channel_id}
            onSelectionChange={(channelId: string | null | undefined) => channelId && change({ channel_id: channelId })}
          />
        </div>

        <Divider className={styles.divider} />

        <div className={styles.actions}>
          <CopyUrlButton webhook={webhook} />

          <Button
            variant="critical-secondary"
            size="sm"
            text={intl.string(t.INTEGRATIONS_WEBHOOK_DELETE)}
            onClick={() => void deleteWebhook.open({ guildId, webhook })}
          />
        </div>
      </div>
    </div>
  );
};

export const WebhookCard = (props: WebhookCardProps) => {
  const { webhook, isOpen, isNew } = props;

  return (
    <IntegrationCard
      id={webhook.id}
      isOpen={isOpen}
      isNew={isNew}
      name={webhook.name ?? ''}
      image={getWebhookPicture(webhook, webhook.avatar)}
      details={[{ icon: ClockIcon, text: getCreatedText(webhook) }]}
    >
      <WebhookForm {...props} />
    </IntegrationCard>
  );
};

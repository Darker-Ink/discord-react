import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { APIWebhook } from 'discord-api-types/v10';
import { Button, Divider, Heading, Text } from 'discord-mana';
import { use } from 'react';
import { useManageableChannels } from '@/features/server-settings/pages/integrations/hooks/useManageableChannels';
import { ARTICLES, WEBHOOK_DOCS } from '@/features/server-settings/pages/integrations/lib/articles';
import { createWebhook } from '@/features/server-settings/pages/integrations/lib/webhookActions';
import { UnsavedChangesContext } from '@/shared/components/UnsavedChanges';
import { helpArticle } from '@/shared/lib/helpArticle';
import { WebhookList } from './WebhookList';
import styles from './WebhookSections.module.css';

interface WebhooksSectionProps {
  guildId: string;
  channel?: Channel;
  webhooks: APIWebhook[];
}

/** The webhooks that people made. */
export const WebhooksSection = ({ guildId, channel, webhooks }: WebhooksSectionProps) => {
  const channels = useManageableChannels(guildId);
  const { tryToLeave } = use(UnsavedChangesContext);
  const target = channel ?? channels[0];
  const create = () => tryToLeave(() => target && void createWebhook(guildId, target.id));

  return (
    <div>
      <Text variant="body-sm/normal">
        {intl.format(t.INTEGRATIONS_WEBHOOKS_DESCRIPTION, {
          helpdeskArticle: helpArticle(ARTICLES.webhooks),
          developersArticle: WEBHOOK_DOCS,
        })}
      </Text>

      <Divider className={styles.divider} />

      {webhooks.length > 0 ? (
        <>
          <div className={styles.create}>
            <Button
              variant="primary"
              size="sm"
              text={intl.string(t.INTEGRATIONS_WEBHOOKS_CREATE)}
              disabled={!target}
              onClick={create}
            />
          </div>

          <WebhookList guildId={guildId} webhooks={webhooks} />
        </>
      ) : (
        <div className={styles.empty}>
          <Heading variant="heading-sm/semibold">{intl.string(t.INTEGRATIONS_WEBHOOKS_EMPTY)}</Heading>

          <Button
            variant="primary"
            text={intl.string(t.INTEGRATIONS_WEBHOOKS_EMPTY_BUTTON)}
            disabled={!target}
            onClick={create}
          />
        </div>
      )}
    </div>
  );
};

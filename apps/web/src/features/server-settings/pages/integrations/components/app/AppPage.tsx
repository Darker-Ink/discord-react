import { getSnowflakeTime, Permissions, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Button,
  Card,
  ClockIcon,
  Divider,
  MessageMarkdownRendererContext,
  renderMessageMarkdown,
  RobotIcon,
  Text,
  UserBio,
  UserIcon,
  WebhookIcon,
} from 'discord-mana';
import { use } from 'react';
import { IntegrationInfo } from '@/features/server-settings/pages/integrations/components/IntegrationInfo';
import { WebhookList } from '@/features/server-settings/pages/integrations/components/webhooks/WebhookList';
import { hasBot, type AppIntegration } from '@/features/server-settings/pages/integrations/lib/groupIntegrations';
import { removeApp } from '@/features/server-settings/pages/integrations/lib/removeApp';
import { UnsavedChangesContext } from '@/shared/components/UnsavedChanges';
import { useAccess } from '@/shared/hooks/useAccess';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { getAppIconURL } from '@/shared/lib/cdn';
import { client } from '@/shared/lib/client';
import { getUserTag } from '@/shared/lib/names';
import { BotCard } from './BotCard';
import { CommandPermissions } from './CommandPermissions';
import { AppSectionTitle } from './AppSectionTitle';
import styles from './AppPage.module.css';

const getDetails = ({ integration: { id, user } }: AppIntegration) => [
  {
    icon: ClockIcon,
    text: intl.formatToPlainString(t.INTEGRATION_ADDED_DATE, { timestamp: getSnowflakeTime(id) }),
  },

  ...(user
    ? [{ icon: UserIcon, text: intl.formatToPlainString(t.INTEGRATION_ADDED_USER, { user: getUserTag(user) }) }]
    : []),
];

const EmptyCard = ({ text }: { text: string }) => (
  <Card className={styles.empty}>
    <Text variant="body-sm/normal" color="text-muted">
      {text}
    </Text>
  </Card>
);

interface AppPageProps {
  guild: Guild;
  integration: AppIntegration;
}

/** Everything about one app: who can use its commands, what its bot can do and its webhooks. */
export const AppPage = ({ guild, integration: appIntegration }: AppPageProps) => {
  const { app, integration, webhooks } = appIntegration;
  const { can } = useGuildPermissions(guild.id);
  const { tryToLeave } = use(UnsavedChangesContext);

  // Looks at its roles again when they change.
  useAccess(guild.id);

  const canRemove = !app.bot || client.permissions.canManageUser(guild.id, Permissions.ManageGuild, app.bot.id);

  return (
    <>
      <div className={styles.header}>
        <IntegrationInfo isHeader name={app.name} image={getAppIconURL(app, 32)} details={getDetails(appIntegration)} />
      </div>

      <MessageMarkdownRendererContext value={renderMessageMarkdown}>
        <UserBio userBio={app.description} className={styles.description} />
      </MessageMarkdownRendererContext>

      {can(Permissions.ManageRoles) && <CommandPermissions guild={guild} integration={appIntegration} />}
      <Divider className={styles.divider} />

      {app.bot && (
        <div className={styles.section}>
          <AppSectionTitle icon={RobotIcon} iconSize="xs" title={intl.string(t.INTEGRATIONS_APPLICATION_BOT)} />

          {hasBot(appIntegration) ? (
            <BotCard guild={guild} app={app} />
          ) : (
            <EmptyCard text={intl.string(t.INTEGRATIONS_APPLICATION_NO_BOT)} />
          )}
        </div>
      )}

      <div className={styles.section}>
        <AppSectionTitle icon={WebhookIcon} title={intl.string(t.INTEGRATIONS_APPLICATION_WEBHOOKS)} />

        {webhooks.length > 0 ? (
          <WebhookList guildId={guild.id} webhooks={webhooks} />
        ) : (
          <EmptyCard
            text={intl.string(
              can(Permissions.ManageWebhooks)
                ? t.INTEGRATIONS_APPLICATION_NO_WEBHOOKS
                : t.INTEGRATIONS_APPLICATION_APPLICATION_WEBHOOK_PERMISSIONS,
            )}
          />
        )}
      </div>

      <Divider className={styles.divider} />

      <div className={styles.remove}>
        <Text variant="body-sm/normal" color="text-default">
          {intl.string(
            canRemove ? t.INTEGRATIONS_APPLICATION_REMOVE_SUMMARY : t.INTEGRATIONS_APPLICATION_REMOVE_NO_PERMISSIONS,
          )}
        </Text>

        <Button
          variant="critical-primary"
          size="sm"
          text={intl.string(t.INTEGRATIONS_APPLICATION_REMOVE)}
          disabled={!canRemove}
          onClick={() => tryToLeave(() => void removeApp.open({ guildId: guild.id, integration }))}
        />
      </div>
    </>
  );
};

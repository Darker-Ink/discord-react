import { Permissions, type Channel, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChannelsFollowedIcon, Divider, Spinner, SpinnerTypes, Text, WebhookIcon } from 'discord-mana';
import { connectService } from '@/features/account';
import { useManageableChannels } from '@/features/server-settings/pages/integrations/hooks/useManageableChannels';
import { useShownServices } from '@/features/server-settings/pages/integrations/hooks/useShownServices';
import { ARTICLES } from '@/features/server-settings/pages/integrations/lib/articles';
import type { IntegrationGroups } from '@/features/server-settings/pages/integrations/lib/groupIntegrations';
import { openSection } from '@/features/server-settings/pages/integrations/lib/integrationsView';
import { SERVICES, type ServiceType } from '@/features/server-settings/pages/integrations/lib/services';
import { createWebhook } from '@/features/server-settings/pages/integrations/lib/webhookActions';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { canInGuild } from '@/shared/lib/guildData';
import { helpArticle } from '@/shared/lib/helpArticle';
import { AppList } from './AppList';
import { IntegrationRow } from './IntegrationRow';
import styles from './Overview.module.css';

const SUMMARIES = {
  twitch: {
    count: t.INTEGRATIONS_TWITCH_SUMMARY,
    empty: t.INTEGRATIONS_TWITCH_EMPTY_SUMMARY,
    button: t.INTEGRATIONS_TWITCH_EMPTY_BUTTON,
  },

  youtube: {
    count: t.INTEGRATIONS_YOUTUBE_SUMMARY,
    empty: t.INTEGRATIONS_YOUTUBE_EMPTY_SUMMARY,
    button: t.INTEGRATIONS_YOUTUBE_EMPTY_BUTTON,
  },
};

const ServiceRow = ({ type, groups }: { type: ServiceType; groups: IntegrationGroups }) => {
  const service = SERVICES[type];
  const { count, empty, button } = SUMMARIES[type];
  const isEmpty = groups[type].length === 0;
  const enabledCount = groups[type].filter(({ enabled }) => enabled).length;

  return (
    <IntegrationRow
      name={intl.string(service.name)}
      service={service}
      details={[{ text: isEmpty ? intl.string(empty) : intl.formatToPlainString(count, { count: enabledCount }) }]}
      isEmpty={isEmpty}
      buttonText={isEmpty ? intl.string(button) : undefined}
      onClick={() => (isEmpty ? void connectService(type) : openSection(type))}
    />
  );
};

interface OverviewProps {
  guild: Guild;
  channel?: Channel;
  groups: IntegrationGroups;
  isLoading: boolean;
}

/** Everything that's connected to the server. For a channel, only what posts into it. */
export const Overview = ({ guild, channel, groups, isLoading }: OverviewProps) => {
  const { webhooks, followed, apps } = groups;
  const { can } = useGuildPermissions(guild.id);
  const services = useShownServices(guild, groups, !channel);
  const channels = useManageableChannels(guild.id);
  const canManageGuild = !channel && can(Permissions.ManageGuild);

  const canManageWebhooks =
    can(Permissions.ManageWebhooks) || (channel && canInGuild(guild, Permissions.ManageWebhooks, channel));

  const target = channel ?? channels[0];
  const followingArticle = helpArticle(ARTICLES.following);
  const hasRows = canManageWebhooks || services.length > 0;

  const openWebhooks = () => {
    openSection('webhooks');

    if (webhooks.length === 0 && target) {
      void createWebhook(guild.id, target.id);
    }
  };

  return (
    <>
      <Text variant="body-sm/normal">
        {intl.format(
          channel ? t.INTEGRATIONS_OVERVIEW_DESCRIPTION_CHANNEL : t.INTEGRATIONS_OVERVIEW_DESCRIPTION_GUILD,
          {
            helpdeskArticle: helpArticle(ARTICLES.integrations),
          },
        )}
      </Text>

      <Divider className={styles.divider} />

      {isLoading ? (
        <Spinner type={SpinnerTypes.SPINNING_CIRCLE} />
      ) : (
        <>
          {canManageWebhooks && (
            <>
              <IntegrationRow
                name={intl.string(t.INTEGRATIONS_WEBHOOKS)}
                icon={WebhookIcon}
                details={[
                  { text: intl.formatToPlainString(t.INTEGRATIONS_WEBHOOKS_SUMMARY, { count: webhooks.length }) },
                ]}
                isEmpty={webhooks.length === 0}
                buttonText={webhooks.length === 0 ? intl.string(t.INTEGRATIONS_WEBHOOKS_EMPTY_BUTTON) : undefined}
                isDisabled={!target}
                onClick={openWebhooks}
              />

              <IntegrationRow
                name={intl.string(t.INTEGRATIONS_CHANNEL_FOLLOWING)}
                icon={ChannelsFollowedIcon}
                details={[
                  {
                    text: intl.formatToPlainString(t.INTEGRATIONS_CHANNEL_FOLLOWING_SUMMARY, {
                      count: followed.length,
                    }),
                  },
                ]}
                isEmpty={followed.length === 0}
                buttonText={
                  followed.length === 0 ? intl.string(t.INTEGRATIONS_CHANNEL_FOLLOWING_EMPTY_BUTTON) : undefined
                }
                onClick={() => (followed.length === 0 ? window.open(followingArticle) : openSection('following'))}
              />
            </>
          )}

          {services.map((type) => (
            <ServiceRow key={type} type={type} groups={groups} />
          ))}

          {canManageGuild && (
            <>
              {hasRows && <Divider className={styles.divider} />}
              <AppList guildId={guild.id} apps={apps} />
            </>
          )}
        </>
      )}
    </>
  );
};

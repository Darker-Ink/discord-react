import { getSnowflakeTime } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  Card,
  ClockIcon,
  Heading,
  isThemeDark,
  RobotIcon,
  SearchBar,
  SlashBoxIcon,
  Stack,
  TagGroup,
  Text,
  useThemeContext,
  WebhookIcon,
} from 'discord-mana';
import { useState } from 'react';
import { UserFlags } from 'discord-api-types/v10';
import noMatchDark from '@/features/server-settings/pages/integrations/assets/no-match-dark.svg';
import noMatchLight from '@/features/server-settings/pages/integrations/assets/no-match-light.svg';
import { useAppsWithCommands } from '@/features/server-settings/pages/integrations/hooks/useAppsWithCommands';
import { hasBot, hasCommandsScope } from '@/features/server-settings/pages/integrations/lib/groupIntegrations';
import type { AppIntegration } from '@/features/server-settings/pages/integrations/lib/groupIntegrations';
import { openSection } from '@/features/server-settings/pages/integrations/lib/integrationsView';
import { getArtworkURL, getAppIconURL } from '@/shared/lib/cdn';
import { isFuzzyMatch } from '@/shared/lib/isFuzzyMatch';
import { getUserTag } from '@/shared/lib/names';
import { notBuiltYet } from '@/shared/lib/notBuiltYet';
import { IntegrationRow } from './IntegrationRow';
import styles from './Overview.module.css';

const NO_APPS_PICTURE = '21f7110f79ffef19fffd9358370afbf23891b43abf872f3c8e77ccc59807b058';
const MIN_APPS_TO_SEARCH = 5;

const matches = ({ app }: AppIntegration, query: string) => {
  return app.id === query || isFuzzyMatch(query, app.name) || isFuzzyMatch(query, app.bot?.username ?? '');
};

const Features = ({ app, hasCommands }: { app: AppIntegration; hasCommands: boolean }) => {
  const isVerified = Boolean((app.app.bot?.public_flags ?? 0) & UserFlags.VerifiedBot);

  const features = [
    hasBot(app) && {
      id: 'bot',
      label: intl.string(isVerified ? t.INTEGRATIONS_APPLICATION_VERIFIED_BOT : t.INTEGRATIONS_APPLICATION_BOT),
      icon: RobotIcon,
    },

    app.webhooks.length > 0 && {
      id: 'webhooks',
      label: intl.formatToPlainString(t.INTEGRATIONS_WEBHOOKS_SUMMARY, { count: app.webhooks.length }),
      icon: WebhookIcon,
    },

    hasCommandsScope(app) && hasCommands && { id: 'commands', label: intl.string(t.COMMANDS), icon: SlashBoxIcon },
  ];

  return (
    <Stack direction="horizontal" gap={4}>
      <TagGroup
        label={intl.string(t.INTEGRATIONS_FEATURES)}
        layout="inline"
        items={features.filter((feature) => feature !== false)}
      />
    </Stack>
  );
};

const NoApps = () => (
  <Card className={styles.empty}>
    <div className={styles.noApps}>
      <img src={getArtworkURL(NO_APPS_PICTURE)} alt="" height={140} aria-hidden className={styles.noAppsPicture} />

      <Heading variant="heading-xl/semibold" color="text-default">
        {intl.string(t.INTEGRATIONS_OVERVIEW_NO_APPLICATIONS)}
      </Heading>

      <Text variant="body-sm/normal" color="text-default">
        {intl.format(t.INTEGRATIONS_OVERVIEW_NO_APPLICATIONS_APP_DIRECTORY_CTA, {
          handleGoToAppDirectory: notBuiltYet,
        })}
      </Text>
    </div>
  </Card>
);

const NoMatch = () => {
  const { theme } = useThemeContext();

  return (
    <div className={styles.noMatch}>
      <img src={isThemeDark(theme) ? noMatchDark : noMatchLight} alt="" className={styles.noMatchPicture} />

      <Card className={styles.empty}>
        <Text variant="body-sm/normal" color="text-muted">
          {intl.string(t.INTEGRATIONS_SEARCH_NO_MATCH)}
        </Text>
      </Card>
    </div>
  );
};

const getAddedText = ({ integration: { id, user } }: AppIntegration) => {
  const timestamp = getSnowflakeTime(id);

  return user
    ? intl.formatToPlainString(t.INTEGRATION_ADDED_USER_DATE, { timestamp, user: getUserTag(user) })
    : intl.formatToPlainString(t.INTEGRATION_ADDED_DATE, { timestamp });
};

/** The bots and apps of a server. */
export const AppList = ({ guildId, apps }: { guildId: string; apps: AppIntegration[] }) => {
  const [query, setQuery] = useState('');
  const appsWithCommands = useAppsWithCommands(guildId);
  const search = query.trim().toLowerCase();
  const found = search ? apps.filter((app) => matches(app, search)) : apps;

  return (
    <>
      <Heading variant="heading-sm/semibold" className={styles.title}>
        {intl.string(t.INTEGRATIONS_APPLICATION_SECTION)}
      </Heading>

      {apps.length >= MIN_APPS_TO_SEARCH && (
        <div className={styles.search}>
          <SearchBar
            query={query}
            placeholder={intl.string(t.INTEGRATIONS_SEARCH)}
            aria-label={intl.string(t.INTEGRATIONS_SEARCH)}
            onChange={setQuery}
            onClear={() => setQuery('')}
          />
        </div>
      )}

      {found.map((app) => (
        <IntegrationRow
          key={app.app.id}
          name={app.app.name}
          image={getAppIconURL(app.app, 48)}
          details={[{ icon: ClockIcon, text: getAddedText(app) }]}
          buttonText={intl.string(t.INTEGRATIONS_APPLICATION_BUTTON)}
          onClick={() => openSection('app', app.app.id)}
        >
          <Features app={app} hasCommands={appsWithCommands.includes(app.app.id)} />
        </IntegrationRow>
      ))}

      {found.length === 0 && (apps.length > 0 ? <NoMatch /> : <NoApps />)}
    </>
  );
};

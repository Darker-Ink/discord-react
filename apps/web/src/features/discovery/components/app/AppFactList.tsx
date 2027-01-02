import type { DirectoryApplication } from '@discord/core';
import { getLanguageName, intl, LOCALES, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, FileIcon, Heading, LinkIcon, LockIcon, Text } from 'discord-mana';
import { GuildFeature } from 'discord-api-types/v10';
import type { ReactNode } from 'react';
import { openAppSearch } from '@/features/discovery/lib/appPlaces';
import styles from './AppFactList.module.css';
import { ServerCount } from './ServerCount';
import { SupportServer } from './SupportServer';

interface AppFactListProps {
  app: DirectoryApplication;

  /** Next to each other, when they're under the text. */
  isGrid?: boolean;
}

const Fact = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className={styles.fact}>
    <Heading variant="heading-xs/semibold" color="text-strong">
      {title}
    </Heading>

    {children}
  </section>
);

const Languages = ({ codes }: { codes: string[] }) => {
  const own = intl.currentLocale;
  const known = Object.keys(LOCALES).filter((code) => codes.includes(code));
  const sorted = [...known.filter((code) => code === own), ...known.filter((code) => code !== own)];

  return (
    <ul className={styles.languages}>
      {sorted.map((code) => (
        <li key={code} className={styles.language}>
          <Text variant={code === own ? 'body-sm/semibold' : 'body-sm/normal'}>{getLanguageName(code)}</Text>
        </li>
      ))}
    </ul>
  );
};

/** What there is to know about an app at a glance. */
export const AppFactList = ({ app, isGrid = false }: AppFactListProps) => {
  const { categories = [], terms_of_service_url: termsURL, privacy_policy_url: policyURL } = app;

  const links = [
    ...(app.directory_entry?.external_urls ?? []).map(({ name, url }) => ({ name, url, Icon: LinkIcon })),
    ...(termsURL ? [{ name: intl.string(t.APP_DIRECTORY_PROFILE_TERMS_LINK), url: termsURL, Icon: FileIcon }] : []),
    ...(policyURL ? [{ name: intl.string(t.APP_DIRECTORY_PROFILE_PRIVACY_LINK), url: policyURL, Icon: LockIcon }] : []),
  ];

  return (
    <div className={clsx(styles.facts, isGrid && styles.grid)}>
      <ServerCount
        app={app}
        renderAround={(count) => <Fact title={intl.string(t.GLOBAL_DISCOVERY_APPS_SERVER_COUNT)}>{count}</Fact>}
      />

      {categories.length > 0 && (
        <Fact title={intl.string(t.APP_DIRECTORY_PROFILE_CATEGORIES_HEADING)}>
          <div className={styles.categories}>
            {categories.map(({ id, name }) => (
              <Clickable
                key={id}
                className={styles.category}
                onClick={() => openAppSearch({ query: '', categoryId: id })}
              >
                <Text variant="body-sm/semibold" color="redesign-button-tertiary-text">
                  {name}
                </Text>
              </Clickable>
            ))}
          </div>
        </Fact>
      )}

      <Fact title={intl.string(t.APP_DIRECTORY_PROFILE_LANGUAGES_HEADING)}>
        <Languages codes={app.directory_entry?.supported_locales ?? []} />
      </Fact>

      {links.length > 0 && (
        <Fact title={intl.string(t.APP_DIRECTORY_PROFILE_LINKS_HEADING)}>
          <div className={styles.links}>
            {links.map(({ name, url, Icon }, index) => (
              <a key={index} className={styles.link} href={url} target="_blank" rel="noreferrer noopener">
                <Icon size="custom" width={20} height={20} color="currentColor" />

                <Text variant="body-sm/medium" selectable>
                  {name}
                </Text>
              </a>
            ))}
          </div>
        </Fact>
      )}

      {app.guild?.features.includes(GuildFeature.Discoverable) && (
        <Fact title={intl.string(t.APP_DIRECTORY_PROFILE_SERVER_HEADING)}>
          <SupportServer guild={app.guild} />
        </Fact>
      )}
    </div>
  );
};

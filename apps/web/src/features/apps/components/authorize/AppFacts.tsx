import { DiscordURL, getSnowflakeTime, type Application, type AuthorizeInfo } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ClockIcon, EmbedIcon, GlobeEarthIcon, LinkIcon, LockIcon, RobotIcon, ShieldIcon, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { describeMessageAccess, Scope } from '@/features/apps/lib/scopes';
import { isParentApp } from '@/shared/lib/applications';
import styles from './AppFacts.module.css';

interface AppFactsProps {
  info: AuthorizeInfo;
  scopes: string[];
  disclosures: number[];
}

interface FactProps {
  icon: typeof LinkIcon;
  children: ReactNode;
}

/** What apps have to tell people about themselves. */
const DISCLOSURES = new Map([
  [1, { icon: GlobeEarthIcon, message: t.OAUTH2_IP_LOCATION_DISCLOSURE }],
  [2, { icon: EmbedIcon, message: t.OAUTH2_ADVERTISEMENTS_DISCLOSURE }],
]);

const Fact = ({ icon: Icon, children }: FactProps) => (
  <div className={styles.fact}>
    <Icon className={styles.icon} color="currentColor" />

    <Text variant="body-xs/normal" color="text-muted">
      {children}
    </Text>
  </div>
);

/** Apps whose own pages are in Discord don't leave it. */
const getRedirectOrigin = ({ application, redirect_uri: address }: AuthorizeInfo) => {
  const surfaces = 'embedded_surfaces' in application ? application.embedded_surfaces : [];

  if (!address || !URL.canParse(address) || (Array.isArray(surfaces) && surfaces.length > 0)) {
    return null;
  }

  const { host, origin, href } = new URL(address);

  return host ? origin : href;
};

const describePolicies = (application: Application) => {
  const { name, privacy_policy_url: privacyPolicyURL, terms_of_service_url: termsOfServiceURL } = application;
  const values = { application: name, discordPrivacyPolicyURL: DiscordURL.Privacy };
  const isParent = isParentApp(application);

  if (privacyPolicyURL && termsOfServiceURL) {
    return intl.format(
      isParent ? t.OAUTH2_DETAILS_PRIVACY_POLICY_WITH_LINKS_PUBLISHER : t.OAUTH2_DETAILS_PRIVACY_POLICY_WITH_LINKS,
      { ...values, privacyPolicyURL, termsOfServiceURL },
    );
  }

  if (privacyPolicyURL) {
    return intl.format(
      isParent
        ? t.OAUTH2_DETAILS_PRIVACY_POLICY_WITH_PRIVACY_POLICY_LINK_PUBLISHER
        : t.OAUTH2_DETAILS_PRIVACY_POLICY_WITH_PRIVACY_POLICY_LINK,
      { ...values, privacyPolicyURL },
    );
  }

  if (termsOfServiceURL) {
    return intl.format(
      isParent
        ? t.OAUTH2_DETAILS_PRIVACY_POLICY_WITH_TERMS_OF_SERVICE_LINK_PUBLISHER
        : t.OAUTH2_DETAILS_PRIVACY_POLICY_WITH_TERMS_OF_SERVICE_LINK,
      { ...values, termsOfServiceURL },
    );
  }

  return intl.format(isParent ? t.OAUTH2_DETAILS_PRIVACY_POLICY_PUBLISHER : t.OAUTH2_DETAILS_PRIVACY_POLICY, values);
};

/** Where the user is sent, whose rules apply, how old the app is and how many use it. */
export const AppFacts = ({ info, scopes, disclosures }: AppFactsProps) => {
  const { application, bot } = info;
  const origin = getRedirectOrigin(info);
  const guildCount = application.approximate_guild_count ?? bot?.approximate_guild_count;

  return (
    <div className={styles.facts}>
      {origin && <Fact icon={LinkIcon}>{intl.format(t.OAUTH2_DETAILS_REDIRECT, { origin })}</Fact>}
      <Fact icon={LockIcon}>{describePolicies(application)}</Fact>

      <Fact icon={ClockIcon}>
        {intl.formatToPlainString(t.OAUTH2_DETAILS_CREATION_DATE, { date: getSnowflakeTime(application.id) })}
      </Fact>

      {scopes.includes(Scope.Bot) && guildCount != null && (
        <Fact icon={RobotIcon}>{intl.formatToPlainString(t.OAUTH2_DETAILS_GUILDS, { guildCount })}</Fact>
      )}

      <Fact icon={ShieldIcon}>{describeMessageAccess(scopes)}</Fact>

      {disclosures.map((type) => {
        const disclosure = DISCLOSURES.get(type);

        return (
          disclosure && (
            <Fact key={type} icon={disclosure.icon}>
              {intl.string(disclosure.message)}
            </Fact>
          )
        );
      })}
    </div>
  );
};

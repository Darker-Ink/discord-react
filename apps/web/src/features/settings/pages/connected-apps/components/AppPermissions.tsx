import type { AppAuthorization } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { EmbedIcon, GlobeEarthIcon, Text, tokens } from 'discord-mana';
import allowedIcon from '@/features/settings/pages/connected-apps/assets/allowed.svg';
import { describeScopes } from '@/shared/lib/scopes';
import { AppSection } from './AppSection';
import styles from './AppPermissions.module.css';

interface AppPermissionsProps {
  authorization: AppAuthorization;
}

/** What apps have to tell people about themselves. */
const DISCLOSURES = new Map([
  [1, { icon: GlobeEarthIcon, color: 'currentColor', message: t.OAUTH2_IP_LOCATION_DISCLOSURE }],
  [2, { icon: EmbedIcon, color: tokens.colors.INTERACTIVE_ICON_DEFAULT, message: t.OAUTH2_ADVERTISEMENTS_DISCLOSURE }],
]);

export const AppPermissions = ({ authorization: { scopes, disclosures = [] } }: AppPermissionsProps) => {
  const permissions = describeScopes(scopes);

  if (permissions.length === 0 && disclosures.length === 0) {
    return null;
  }

  return (
    <AppSection
      title={intl.string(t.PERMISSIONS)}
      summary={
        <Text variant="body-sm/normal" color="text-subtle" className={styles.summary}>
          {intl.format(t.AUTHORIZED_APPS_PERMISSIONS_DESCRIPTION, { numPermissions: permissions.length })}
        </Text>
      }
    >
      <ul>
        {permissions.map((permission, index) => (
          <li key={index} className={styles.permission}>
            <img className={styles.allowed} src={allowedIcon} alt="" />
            <Text variant="body-sm/normal">{permission}</Text>
          </li>
        ))}

        {disclosures.map((type) => {
          const disclosure = DISCLOSURES.get(type);

          return (
            disclosure && (
              <li key={`disclosure-${type}`} className={styles.permission}>
                <disclosure.icon className={styles.disclosure} color={disclosure.color} />
                <Text variant="body-sm/normal">{intl.string(disclosure.message)}</Text>
              </li>
            )
          );
        })}
      </ul>
    </AppSection>
  );
};

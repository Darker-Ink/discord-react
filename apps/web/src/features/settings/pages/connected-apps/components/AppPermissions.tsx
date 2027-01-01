import type { AppAuthorization } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import allowedIcon from '@/features/settings/pages/connected-apps/assets/allowed.svg';
import { DISCLOSURES } from '@/shared/lib/disclosures';
import { describeScopes } from '@/shared/lib/scopes';
import { AppSection } from './AppSection';
import styles from './AppPermissions.module.css';

interface AppPermissionsProps {
  authorization: AppAuthorization;
}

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

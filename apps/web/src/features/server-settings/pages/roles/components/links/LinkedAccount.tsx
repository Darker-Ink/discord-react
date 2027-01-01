import type { Integration, RoleRequirement } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { AvatarSizes, HiddenVisually, IconButton, Text, Tooltip, XSmallIcon } from 'discord-mana';
import { getAppRules, getServiceRules } from '@/features/server-settings/pages/roles/lib/linkRules';
import { useShownPlatform } from '@/features/settings/pages/connected-apps/hooks/useShownPlatform';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { LinkRuleRow, type LinkRuleValue } from './LinkRuleRow';
import styles from './LinkedAccount.module.css';

interface LinkedAccountProps {
  /** All of the same account. */
  links: RoleRequirement[];

  integrations: Integration[] | undefined;
  isLocked: boolean;
  onRemove: () => void;
  onChangeRule: (field: string, rule: LinkRuleValue | null) => void;
}

/** An account that the role needs, with what's required of it. */
export const LinkedAccount = ({ links, integrations, isLocked, onRemove, onChangeRule }: LinkedAccountProps) => {
  const { connection_type: type, application_id: appId } = links[0]!;
  const service = useShownPlatform(type);
  const integration = appId ? integrations?.find(({ application }) => application?.id === appId) : undefined;
  const app = integration?.application;

  if (appId && !app) {
    return null;
  }

  const rules = app ? getAppRules(integration?.role_connections_metadata ?? []) : getServiceRules(type);

  return (
    <div className={styles.account}>
      <div className={clsx(styles.header, rules.length > 0 && styles.withRules)}>
        {app?.bot && <UserAvatar user={app.bot} size={AvatarSizes.SIZE_24} className={styles.icon} />}

        {!app && (
          <img
            src={service.icon}
            alt={intl.formatToPlainString(t.IMG_ALT_LOGO, { name: service.name })}
            className={styles.icon}
          />
        )}

        <Text variant="body-md/medium" className={styles.name}>
          {intl.format(t.ROLE_EDIT_CONNECTIONS_CONTROLS_MUST_HAVE_ACCOUNT, { platformName: app?.name ?? service.name })}
        </Text>

        <Tooltip text={intl.string(t.REMOVE)}>
          <div>
            <IconButton
              variant="icon-only"
              size="sm"
              icon={XSmallIcon}
              aria-label={intl.string(t.REMOVE)}
              disabled={isLocked}
              onClick={onRemove}
            />
          </div>
        </Tooltip>
      </div>

      {rules.length > 0 && (
        <table className={clsx(styles.rules, app && styles.ofApp)}>
          <thead>
            <tr>
              <th scope="col" />

              {[t.ROLE_LINK_RULES_SUMMARY, t.ROLE_LINK_RULES_VALUE, t.ROLE_LINK_RULES_ENABLED].map((label) => (
                <th key={label.toString()} scope="col">
                  <HiddenVisually>{intl.string(label)}</HiddenVisually>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rules.map((rule) => (
              <LinkRuleRow
                key={rule.field}
                rule={rule}
                link={links.find((link) => link.connection_metadata_field === rule.field)}
                isLocked={isLocked}
                onChange={(value) => onChangeRule(rule.field, value)}
              />
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

import { intl, t } from '@discord/i18n';
import { Button, CirclePlusIcon, Heading, InlineNotice, RadioGroup, Text, TextButton } from 'discord-mana';
import { useEffect } from 'react';
import { RoleTabPage } from '@/features/server-settings/pages/roles/components/RoleTabPage';
import { useRoleLinks } from '@/features/server-settings/pages/roles/hooks/useRoleLinks';
import {
  addLink,
  groupLinks,
  removeAccount,
  setLinkRule,
  type LinkMode,
} from '@/features/server-settings/pages/roles/lib/roleLinks';
import type { RoleTabProps } from '@/features/server-settings/pages/roles/lib/tabProps';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import { LinkedAccount } from './LinkedAccount';
import styles from './LinksTab.module.css';

const LINKED_ROLES_ARTICLE = '10388356626711';
const MAX_LINKS = 10;

/** Which accounts on other sites people need to get the role. */
export const LinksTab = ({ guild, role, isLocked, header }: RoleTabProps) => {
  const { mode, links, change } = useRoleLinks(role.id);
  const integrations = useClientStore('serverLists', (state) => state.integrations[guild.id]?.value);
  const memberCount = useClientStore('memberCounts', (state) => state.roles[guild.id]?.[role.id] ?? 0);

  useEffect(() => void client.serverLists.loadIntegrations(guild.id).catch(() => {}), [guild.id]);

  const canAdd = !isLocked && memberCount === 0;
  const accounts = groupLinks(links);

  const add = () => {
    void serverSettingsModals.addRoleLink.open({
      usedServices: new Set(links.map((link) => link.connection_type)),
      integrations: integrations ?? [],
      onAdd: (link) => change(addLink(links, link), mode),
    });
  };

  const title = <Heading variant="body-sm/medium">{intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_HEADER)}</Heading>;

  const description = intl.format(t.ROLE_EDIT_CONNECTIONS_CONTROLS_DESCRIPTION_LEARN_MORE, {
    helpdeskArticleUrl: helpArticle(LINKED_ROLES_ARTICLE),
  });

  return (
    <RoleTabPage header={header}>
      {memberCount > 0 && (
        <div className={styles.warning}>
          <InlineNotice
            type="warning"
            role="none"
            message={intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_MEMBERS_WARNING)}
          />
        </div>
      )}

      {links.length === 0 ? (
        <div className={styles.empty}>
          {title}

          <Text variant="body-sm/normal" color="text-default" className={styles.emptyText}>
            {description}
          </Text>

          <Button
            text={intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_ADD_CONNECTION)}
            fullWidth
            disabled={!canAdd}
            onClick={add}
          />
        </div>
      ) : (
        <>
          <div className={styles.title}>
            {title}

            <TextButton
              variant="critical"
              textVariant="body-sm/semibold"
              text={intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_CLEAR_ALL)}
              disabled={isLocked}
              onClick={() => change([], mode)}
            />
          </div>

          <Text variant="body-sm/normal">{description}</Text>

          <RadioGroup<LinkMode>
            label={intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_REQUIREMENTS)}
            options={[
              { name: intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_OR_DESCRIPTION), value: 'any' },
              { name: intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_AND_DESCRIPTION), value: 'all' },
            ]}
            value={mode}
            onChange={(next) => change(links, next)}
            disabled={isLocked || accounts.length < 2}
          />

          <div className={styles.accounts}>
            {accounts.map((account) => (
              <LinkedAccount
                key={`${account[0]!.connection_type}:${account[0]!.application_id ?? ''}`}
                links={account}
                integrations={integrations}
                isLocked={isLocked}
                onRemove={() => change(removeAccount(links, account[0]!), mode)}
                onChangeRule={(field, rule) => change(setLinkRule(links, account[0]!, field, rule), mode)}
              />
            ))}
          </div>

          {links.length < MAX_LINKS && (
            <Button
              variant="secondary"
              text={intl.string(t.ROLE_EDIT_CONNECTIONS_CONTROLS_ADD_CONNECTION)}
              icon={CirclePlusIcon}
              fullWidth
              disabled={!canAdd}
              onClick={add}
            />
          )}
        </>
      )}
    </RoleTabPage>
  );
};

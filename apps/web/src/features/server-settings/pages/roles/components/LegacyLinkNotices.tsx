import type { Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { InlineNotice } from 'discord-mana';
import { useStore } from 'zustand';
import { savedLinksStore } from '@/features/server-settings/pages/roles/lib/roleLinks';
import { getPlatform } from '@/features/settings/pages/connected-apps/lib/platforms';

/** For roles that need an account on a site whose old connection goes away. */
export const LegacyLinkNotices = ({ role }: { role: Role }) => {
  const requirements = useStore(savedLinksStore, (state) => state[role.id]);
  const types = new Set(requirements?.flat().map((link) => link.connection_type));

  return [...types].map((type) => {
    const platform = getPlatform(type);

    return (
      platform?.rolesEndAt && (
        <InlineNotice
          key={type}
          type="warning"
          role="none"
          message={intl.format(t.LINKED_ROLES_DEPRECATION_SETTINGS_NOTICE, {
            connectionName: platform.name,
            date: intl.data.formatDate(platform.rolesEndAt, { dateStyle: 'long' }),
          })}
        />
      )
    );
  });
};

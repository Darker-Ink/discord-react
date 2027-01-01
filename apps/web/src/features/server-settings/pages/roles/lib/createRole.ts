import { intl, t } from '@discord/i18n';
import { client } from '@/shared/lib/client';

export const createRole = (guildId: string) => {
  return client.roles.create(guildId, {
    name: intl.string(t.NEW_ROLE),
    color: 0,
    colors: { primary_color: 0, secondary_color: null, tertiary_color: null },
    permissions: '0',
  });
};

import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem } from 'discord-mana';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { useCurrentUser, useGuild } from '@/shared/hooks/useEntities';

/** For owners, to give the server to someone else. */
export const useTransferItem = (user: User, guildId: string) => {
  const guild = useGuild(guildId);
  const owner = useCurrentUser();

  return (
    guild &&
    owner &&
    guild.owner_id === owner.id &&
    user.id !== owner.id &&
    !user.bot && (
      <MenuItem
        id="transfer-ownership"
        color="danger"
        label={intl.string(t.TRANSFER_OWNERSHIP)}
        action={() => {
          void serverSettingsModals.transferOwnership.open({
            guild: guild as Parameters<typeof serverSettingsModals.transferOwnership.open>[0]['guild'],
            owner,
            newOwner: user,
            needsEmailCode: !owner.mfa_enabled,
          });
        }}
      />
    )
  );
};

import type { GuildSummary, JoinRequestStatus } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { navigate } from 'wouter/use-browser-location';
import { guildModals } from '@/features/guilds';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import { client } from '@/shared/lib/client';
import { getChannelPath, getPendingServerPath } from '@/shared/lib/routes';

interface PendingServerMenuProps {
  guild: GuildSummary;
  status: JoinRequestStatus;
  onClose: () => void;
}

export const PendingServerMenu = ({ guild, status, onClose }: PendingServerMenuProps) => {
  const copyIdItem = useCopyIdItem(intl.string(t.COPY_ID_GUILD), guild.id);
  const isStarted = status === 'STARTED';

  const reapply = async () => {
    await client.joining.restartRequest(guild.id);
    navigate(getPendingServerPath(guild.id));
  };

  const withdraw = () => {
    const onWithdrawn = () => {
      if (window.location.pathname === getPendingServerPath(guild.id)) {
        navigate(getChannelPath(null));
      }
    };

    if (isStarted) {
      void guildModals.discardApplication.open({ guildId: guild.id, onWithdrawn });
    } else {
      void guildModals.withdrawApplication.open({ guild, onWithdrawn });
    }
  };

  return (
    <Menu
      navId="join-request-guild-context"
      aria-label={intl.string(t.GUILD_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>
        {status === 'REJECTED' && (
          <MenuItem
            id="reapply"
            label={intl.string(t.MEMBER_VERIFICATION_PENDING_APPLICATION_MODAL_REAPPLY)}
            action={() => void reapply().catch(() => undefined)}
          />
        )}

        <MenuItem
          id="withdraw"
          label={intl.string(
            isStarted ? t.MEMBER_VERIFICATION_DISCARD_APPLICATION : t.MEMBER_VERIFICATION_CANCEL_APPLICATION,
          )}
          color="danger"
          action={withdraw}
        />
      </MenuGroup>

      <MenuGroup>{copyIdItem}</MenuGroup>
    </Menu>
  );
};

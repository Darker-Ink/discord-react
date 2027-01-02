import { ChannelType, isThread, isVocal, Permissions, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChatIcon, SettingsIcon, UserPlusIcon } from 'discord-mana';
import type { ReactNode } from 'react';
import { openChannelSettings } from '@/features/channel-settings';
import { useIsInFavorites } from '@/features/channel-list/lib/listPlace';
import { openInvite } from '@/features/invites';
import { openVoiceChat } from '@/features/voice';
import { RowAction } from '@/shared/components/RowAction';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { useRovingFocus } from '@/shared/hooks/useRovingFocus';
import styles from './ChannelActions.module.css';

/** Any of these is enough to have something to edit. */
const EDITING = [Permissions.ManageChannels, Permissions.ManageRoles, Permissions.ManageWebhooks];

interface ChannelActionsProps {
  channel: Channel;
  isSelected: boolean;

  /** The user is in this voice channel. */
  isConnected?: boolean;

  /** The user can't connect to it. */
  isLocked?: boolean;

  /** Shown when the buttons aren't. */
  info: ReactNode;
}

/** The buttons at the end of a channel. */
export const ChannelActions = ({
  channel,
  isSelected,
  isConnected = false,
  isLocked = false,
  info,
}: ChannelActionsProps) => {
  const { can } = usePermissions(channel.id);
  const isInFavorites = useIsInFavorites();
  const isVoice = isVocal(channel);
  const isHighlighted = isSelected || isConnected;
  const { tabIndex } = useRovingFocus(channel.id);
  const actionTabIndex = isHighlighted ? 0 : tabIndex;

  if (isLocked) {
    return info && <div className={styles.info}>{info}</div>;
  }

  return (
    <>
      <div
        className={clsx(
          styles.actions,
          isHighlighted && styles.selected,
          (isVoice ? isConnected : isSelected) && !info && styles.pinned,
        )}
      >
        {isVoice && (
          <RowAction
            tabIndex={actionTabIndex}
            className={clsx(styles.action, !isConnected && styles.onlyOnHover)}
            icon={ChatIcon}
            label={intl.string(t.OPEN_CHAT)}
            onClick={() => openVoiceChat(channel)}
          />
        )}

        {can(Permissions.CreateInstantInvite) && !isThread(channel) && (
          <RowAction
            tabIndex={actionTabIndex}
            className={styles.action}
            icon={UserPlusIcon}
            label={intl.string(channel.type === ChannelType.GuildVoice ? t.INVITE_TO_VOICE : t.INVITE_TO_CHANNEL)}
            onClick={() => openInvite(channel.guild_id ?? '', channel.id)}
          />
        )}

        {EDITING.some(can) && !isInFavorites && (
          <RowAction
            tabIndex={actionTabIndex}
            className={styles.action}
            icon={SettingsIcon}
            label={intl.string(t.EDIT_CHANNEL)}
            onClick={() => openChannelSettings(channel.id)}
          />
        )}
      </div>

      {info && <div className={styles.info}>{info}</div>}
    </>
  );
};

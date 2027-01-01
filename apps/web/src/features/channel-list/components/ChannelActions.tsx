import { ChannelType, isVocal, Permissions, type Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { ChatIcon, SettingsIcon, UserPlusIcon } from 'discord-mana';
import type { ReactNode } from 'react';
import { useLocation } from 'wouter';
import { openInvite } from '@/features/invites';
import { RowAction } from '@/shared/components/RowAction';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './ChannelActions.module.css';

/** Any of these is enough to have something to edit. */
const EDITING = [Permissions.ManageChannels, Permissions.ManageRoles, Permissions.ManageWebhooks];

interface ChannelActionsProps {
  channel: Channel;
  isSelected: boolean;

  /** The user can't connect to it. */
  isLocked: boolean;

  /** Shown when the buttons aren't. */
  info: ReactNode;
}

/** The buttons at the end of a channel. The one for the settings doesn't do anything yet. */
export const ChannelActions = ({ channel, isSelected, isLocked, info }: ChannelActionsProps) => {
  const { can } = usePermissions(channel.id);
  const [, navigate] = useLocation();
  const isVoice = isVocal(channel);

  if (isLocked) {
    return info && <div className={styles.info}>{info}</div>;
  }

  return (
    <>
      <div className={clsx(styles.actions, isSelected && styles.selected, isSelected && !info && styles.pinned)}>
        {isVoice && (
          <RowAction
            className={clsx(styles.action, styles.onlyOnHover)}
            icon={ChatIcon}
            label={intl.string(t.OPEN_CHAT)}
            onClick={() => navigate(getChannelPath(channel.guild_id, channel.id))}
          />
        )}

        {can(Permissions.CreateInstantInvite) && (
          <RowAction
            className={styles.action}
            icon={UserPlusIcon}
            label={intl.string(channel.type === ChannelType.GuildVoice ? t.INVITE_TO_VOICE : t.INVITE_TO_CHANNEL)}
            onClick={() => openInvite(channel.guild_id ?? '', channel.id)}
          />
        )}

        {EDITING.some(can) && (
          <RowAction className={styles.action} icon={SettingsIcon} label={intl.string(t.EDIT_CHANNEL)} />
        )}
      </div>

      {info && <div className={styles.info}>{info}</div>}
    </>
  );
};

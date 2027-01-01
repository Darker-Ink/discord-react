import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Button, ThemeProvider, ThemeTypes, UserPlusIcon } from 'discord-mana';
import artwork from '@/features/call/assets/invite-friends.svg';
import { openInvite } from '@/features/invites';
import styles from './InviteTile.module.css';

/** Next to someone who's alone in a voice channel. */
export const InviteTile = ({ channel }: { channel: Channel }) => (
  <ThemeProvider theme={ThemeTypes.ONYX} disableAdaptiveTheme>
    {(className) => (
      <div className={clsx(styles.tile, className)}>
        <img className={styles.artwork} src={artwork} alt="" />

        <Button
          variant="secondary"
          icon={UserPlusIcon}
          text={intl.string(t.INVITE_TO_VOICE)}
          onClick={() => openInvite(channel.guild_id ?? '', channel.id)}
        />
      </div>
    )}
  </ThemeProvider>
);

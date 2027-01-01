import type { Channel, User, VoiceState } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, Popout, Tooltip, useProfileAssets } from 'discord-mana';
import { useRef } from 'react';
import { UserMenu } from '@/features/user-menu';
import { ProfilePopout } from '@/features/user-profile';
import { getSoundStatus } from '@/features/voice/lib/soundStatus';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useMember, useUser } from '@/shared/hooks/useEntities';
import { useSpeaking } from '@/shared/hooks/useSpeaking';
import { useUserVolume } from '@/shared/hooks/useUserVolume';
import { getDisplayName } from '@/shared/lib/names';
import styles from './PanelUsers.module.css';

const AVATAR_SIZE = 24;

interface PanelUserProps {
  channel: Channel;
  state: VoiceState;
}

const KnownPanelUser = ({ channel, state, user }: PanelUserProps & { user: User }) => {
  const buttonRef = useRef<HTMLElement>(null);
  const { profileAvatarURL } = useProfileAssets();
  const guildId = channel.guild_id ?? null;
  const name = getDisplayName(user, useMember(guildId, user.id));
  const isSpeaking = useSpeaking(user.id);
  const status = getSoundStatus(state, useUserVolume(user.id).isMuted);

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <UserMenu {...props} userId={user.id} guildId={guildId} channelId={channel.id} />
  ));

  return (
    <>
      <Popout
        targetElementRef={buttonRef}
        position="top"
        renderPopout={({ closePopout }) => (
          <ProfilePopout user={user} guildId={guildId} channelId={channel.id} closePopout={closePopout} />
        )}
      >
        {(popoutProps) => (
          <Tooltip
            text={
              status
                ? intl.formatToPlainString(t.VOICE_PANEL_USER_TOOLTIP, { userName: name, status: status.label })
                : name
            }
          >
            <Clickable
              {...popoutProps}
              innerRef={buttonRef}
              className={clsx(styles.user, isSpeaking && styles.speaking)}
              style={{
                backgroundImage: `url(${profileAvatarURL({ user, canAnimate: false, size: AVATAR_SIZE })})`,
              }}
              onContextMenu={openContextMenu}
            >
              {status && (
                <status.Icon
                  className={clsx(styles.status, status.isByServer && styles.byServer)}
                  size="xs"
                  color="currentColor"
                />
              )}
            </Clickable>
          </Tooltip>
        )}
      </Popout>

      {contextMenu}
    </>
  );
};

export const PanelUser = (props: PanelUserProps) => {
  const user = useUser(props.state.user_id);

  return user ? <KnownPanelUser {...props} user={user} /> : null;
};

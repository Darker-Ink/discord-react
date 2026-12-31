import type { User, VoiceState } from '@discord-react/core';
import { Clickable, Popout, Text, UserGuildTag } from 'discord-mana';
import { useRef } from 'react';
import { UserMenu } from '@/features/user-menu';
import { ProfilePopout } from '@/features/user-profile';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useMember, useUser } from '@/shared/hooks/useEntities';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getDisplayName } from '@/shared/lib/names';
import { useSmallAvatar } from '@/features/channel-list/hooks/useSmallAvatar';
import { VoiceUserIcons } from './VoiceUserIcons';
import styles from './VoiceUsers.module.css';

interface VoiceUserProps {
  guildId: string;
  state: VoiceState;
}

const KnownVoiceUser = ({ guildId, state, user }: VoiceUserProps & { user: User }) => {
  const buttonRef = useRef<HTMLElement>(null);
  const avatar = useSmallAvatar(user);
  const visibleUser = useVisibleUser(user);
  const name = getDisplayName(user, useMember(guildId, user.id));

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <UserMenu {...props} userId={user.id} guildId={guildId} channelId={state.channel_id} />
  ));

  return (
    <>
      <Popout
        targetElementRef={buttonRef}
        position="right"
        spacing={17}
        renderPopout={({ closePopout }) => (
          <ProfilePopout user={user} guildId={guildId} channelId={state.channel_id} closePopout={closePopout} />
        )}
      >
        {(popoutProps) => (
          <Clickable {...popoutProps} innerRef={buttonRef} className={styles.user} onContextMenu={openContextMenu}>
            <div className={styles.avatar} style={{ backgroundImage: `url(${avatar})` }} />

            <div className={styles.nameLine}>
              <Text className={styles.name} variant="body-sm/medium" color="none" lineClamp={1}>
                {name}
              </Text>

              <UserGuildTag className={styles.tag} primaryGuild={visibleUser.primary_guild} disableGuildProfile />
            </div>

            <VoiceUserIcons state={state} />
          </Clickable>
        )}
      </Popout>

      {contextMenu}
    </>
  );
};

/** Someone in a voice channel. Clicking them opens their profile. */
export const VoiceUser = (props: VoiceUserProps) => {
  const user = useUser(props.state.user_id);

  return user ? <KnownVoiceUser {...props} user={user} /> : null;
};

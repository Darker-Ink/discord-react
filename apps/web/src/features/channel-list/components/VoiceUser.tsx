import { Permissions, type Channel, type User, type VoiceState } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, Popout, SpeakingStates, Text, Tooltip, UserGuildTag } from 'discord-mana';
import { useRef } from 'react';
import { useSmallAvatar } from '@/shared/hooks/useSmallAvatar';
import { useHoverDelay } from '@/features/channel-list/hooks/useHoverDelay';
import { useVoiceUser } from '@/features/channel-list/hooks/useVoiceUser';
import { endDrag, startDrag } from '@/features/channel-list/lib/draggedUser';
import { getVoiceIcons, getVoiceUserLabel } from '@/features/channel-list/lib/voiceUserIcons';
import { UserMenu } from '@/features/user-menu';
import { ProfilePopoutContainer } from '@/features/user-profile';
import { watchStream } from '@/features/voice';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useMember, useUser } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { useVoiceStatus } from '@/features/soundboard';
import { useSpeaking } from '@/shared/hooks/useSpeaking';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getDisplayName } from '@/shared/lib/names';
import { StreamPopout } from './StreamPopout';
import { VoiceUserIcons } from './VoiceUserIcons';
import styles from './VoiceUsers.module.css';

interface VoiceUserProps {
  channel: Channel;
  guildId: string;
  state: VoiceState;
}

const KnownVoiceUser = ({ channel, guildId, state, user }: VoiceUserProps & { user: User }) => {
  const buttonRef = useRef<HTMLElement>(null);
  const avatar = useSmallAvatar(user);
  const visibleUser = useVisibleUser(user);
  const name = getDisplayName(user, useMember(guildId, user.id));
  const local = useVoiceUser(state);
  const isSpeaking = useSpeaking(user.id);
  const voiceStatus = useVoiceStatus(user.id);
  const isHeard = isSpeaking && !local.isMutedByUser && !local.selfMute && !state.mute;
  const canDrag = usePermissions(channel.id).can(Permissions.MoveMembers);

  const preview = useHoverDelay();

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <UserMenu {...props} userId={user.id} guildId={guildId} channelId={channel.id} />
  ));

  return (
    <>
      <ProfilePopoutContainer
        user={user}
        guildId={guildId}
        channelId={channel.id}
        targetElementRef={buttonRef}
        position="right"
        spacing={17}
      >
        {(popoutProps) => (
          <Tooltip text={local.isOnOtherDevice ? intl.string(t.CONNECTED_ON_ANOTHER_CLIENT) : null}>
            <Clickable
              {...popoutProps}
              innerRef={buttonRef}
              className={clsx(styles.user, local.isOnOtherDevice && styles.onOtherDevice)}
              aria-label={getVoiceUserLabel(name, state, local)}
              focusProps={{ offset: { right: 4 } }}
              onMouseEnter={() => preview.handleHoverChange(true)}
              onMouseLeave={() => preview.handleHoverChange(false)}
              onMouseDown={() => {
                popoutProps.onMouseDown();
                preview.hide();
              }}
              draggable={canDrag}
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = 'move';
                startDrag({ userId: user.id, guildId, fromChannelId: channel.id });
              }}
              onDragEnd={endDrag}
              onDoubleClick={() => {
                if (state.self_stream) {
                  void watchStream(channel, user.id);
                }
              }}
              onContextMenu={openContextMenu}
            >
              <div
                className={clsx(
                  styles.avatar,
                  voiceStatus && styles.speaking,
                  voiceStatus === SpeakingStates.PLAYING_SOUNDBOARD && styles.playingSound,
                )}
                style={{ backgroundImage: `url(${avatar})` }}
              />

              <div className={styles.nameLine}>
                <Text
                  className={clsx(styles.name, isHeard && styles.heard)}
                  variant="body-sm/medium"
                  color="none"
                  lineClamp={1}
                >
                  {name}
                </Text>

                <UserGuildTag className={styles.tag} primaryGuild={visibleUser.primary_guild} disableGuildProfile />
              </div>

              {!local.isOnOtherDevice && (
                <VoiceUserIcons icons={getVoiceIcons(state, local)} isLive={state.self_stream ?? false} />
              )}
            </Clickable>
          </Tooltip>
        )}
      </ProfilePopoutContainer>

      {state.self_stream && preview.isShown && (
        <Popout
          shouldShow
          targetElementRef={buttonRef}
          position="right"
          align="top"
          spacing={17}
          onRequestClose={preview.hide}
          renderPopout={() => (
            <StreamPopout
              channel={channel}
              guildId={guildId}
              user={user}
              onHoverChange={preview.handleHoverChange}
              onClose={preview.hide}
            />
          )}
        >
          {() => null}
        </Popout>
      )}

      {contextMenu}
    </>
  );
};

/** Someone in a voice channel. Clicking them opens their profile, and a double click their shared screen. */
export const VoiceUser = (props: VoiceUserProps) => {
  const user = useUser(props.state.user_id);

  return user ? <KnownVoiceUser {...props} user={user} /> : null;
};

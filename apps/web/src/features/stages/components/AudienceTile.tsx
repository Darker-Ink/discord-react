import { getStageState, type Channel, type VoiceParticipant } from '@discord/core';
import clsx from 'clsx';
import { BoostGemIcon, Clickable, DenyIcon, EyeSlashIcon, HandRequestSpeakIcon, Popout, Text } from 'discord-mana';
import { useRef } from 'react';
import { useIsUnwanted } from '@/shared/hooks/useIsUnwanted';
import { UserMenu } from '@/features/user-menu';
import { ProfilePopout } from '@/features/user-profile';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { getAvatarURL } from '@/shared/lib/avatars';
import styles from './AudienceTile.module.css';

const AVATAR_SIZE = 56;

interface AudienceTileProps {
  person: VoiceParticipant;
  channel: Channel;
}

/** Someone who listens to a stage. A hand says that they'd like to speak, and a green one that they may. */
export const AudienceTile = ({ person, channel }: AudienceTileProps) => {
  const { state, user, member, name } = person;
  const ref = useRef<HTMLElement>(null);
  const { isBlocked, isIgnored } = useIsUnwanted(state.user_id);
  const place = { guildId: channel.guild_id ?? null, channelId: channel.id };
  const stageState = getStageState(state);

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <UserMenu {...props} {...place} userId={state.user_id} />
  ));

  return (
    user && (
      <>
        <Popout
          targetElementRef={ref}
          position="right"
          renderPopout={({ closePopout }) => <ProfilePopout {...place} user={user} closePopout={closePopout} />}
        >
          {(popoutProps) => (
            <Clickable {...popoutProps} innerRef={ref} className={styles.tile} onContextMenu={openContextMenu}>
              <div className={styles.face}>
                {stageState !== 'audience' && (
                  <HandRequestSpeakIcon
                    className={clsx(styles.hand, stageState === 'invited' && styles.invited)}
                    size="custom"
                    width={12}
                    height={12}
                    color="currentColor"
                  />
                )}

                <img
                  className={clsx(styles.avatar, (isBlocked || isIgnored) && styles.faded)}
                  src={getAvatarURL(user, channel.guild_id, { size: AVATAR_SIZE })}
                  alt=""
                />
              </div>

              <div className={styles.name}>
                {isBlocked && (
                  <DenyIcon className={styles.problem} size="custom" width={12} height={12} color="var(--red-400)" />
                )}

                {isIgnored && (
                  <EyeSlashIcon className={styles.problem} size="custom" width={12} height={12} color="currentColor" />
                )}

                <Text className={styles.text} variant="body-sm/normal" color="text-strong">
                  {name}
                </Text>

                {member?.premium_since && (
                  <BoostGemIcon
                    className={styles.boost}
                    size="custom"
                    width={10}
                    height={16}
                    color="var(--guild-boosting-pink)"
                  />
                )}
              </div>
            </Clickable>
          )}
        </Popout>

        {contextMenu}
      </>
    )
  );
};

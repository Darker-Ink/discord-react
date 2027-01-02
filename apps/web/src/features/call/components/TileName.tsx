import type { CallStream, CallUser, Channel } from '@discord/core';
import { MemberFlags } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { DenyIcon, EyeSlashIcon, ScreenIcon, ShieldLockIcon, Text, tokens, Tooltip } from 'discord-mana';
import { useIsVerified } from '@/features/voice';
import { useUserVolume } from '@/shared/hooks/useUserVolume';
import { useIsIdle } from '@/features/call/lib/idle';
import { getSoundProblem } from '@/features/call/lib/soundIcon';
import { TILE_WIDTHS } from '@/features/call/lib/tileSize';
import { useMember } from '@/shared/hooks/useEntities';
import { SoundIcon } from './SoundIcon';
import styles from './TileName.module.css';

export interface TileNameProps {
  participant: CallUser | CallStream;
  channel: Channel;

  /** Of the tile, in pixels. */
  width: number;

  isBlocked: boolean;
  isIgnored: boolean;
}

/** Who a tile is of, and why they aren't heard. When nothing moves, only the reason stays. */
export const TileName = ({ participant, channel, width, isBlocked, isIgnored }: TileNameProps) => {
  const isIdle = useIsIdle();
  const local = useUserVolume(participant.userId);
  const member = useMember(channel.guild_id, participant.userId);
  const state = participant.kind === 'user' ? participant.participant?.state : undefined;
  const isVerified = useIsVerified(channel, participant.userId);
  const problem = state ? getSoundProblem(state, local) : null;
  const isGuest = ((member?.flags ?? 0) & MemberFlags.IsGuest) !== 0;
  const name = isGuest ? `${participant.name} ${intl.string(t.GUEST_NAME_SUFFIX)}` : participant.name;

  if (isIdle && !problem && !isBlocked && !isIgnored && !isVerified) {
    return null;
  }

  return (
    <Text
      className={styles.name}
      variant={width <= TILE_WIDTHS.compact ? 'body-sm/normal' : 'body-md/normal'}
      color="none"
    >
      {problem && <SoundIcon className={styles.icon} problem={problem} />}

      {isBlocked && (
        <span className={styles.blocked}>
          <DenyIcon size="custom" width={12} height={12} color="currentColor" />
        </span>
      )}

      {isIgnored && <EyeSlashIcon className={styles.ignored} size="custom" color="currentColor" />}

      {!isIdle && (
        <>
          {participant.kind === 'stream' && <ScreenIcon className={styles.icon} size="md" color="currentColor" />}
          <span className={styles.text}>{name}</span>
        </>
      )}

      {isVerified && (
        <Tooltip text={intl.string(t.E2EE_USER_VERIFIED_TOOLTIP)}>
          <ShieldLockIcon
            className={styles.verified}
            size="xs"
            color={tokens.colors.TEXT_STRONG}
            aria-label={intl.string(t.E2EE_USER_VERIFIED_A11Y)}
          />
        </Tooltip>
      )}
    </Text>
  );
};

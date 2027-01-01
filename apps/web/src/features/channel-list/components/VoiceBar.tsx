import type { VoiceState } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text, VoiceNormalIcon } from 'discord-mana';
import { ListBar } from '@/shared/components/ListBar';
import { VoiceAvatars } from './VoiceAvatars';
import styles from './VoiceBar.module.css';

const MAX_AVATARS = 4;
const AVATAR_SIZE = 16;

interface VoiceBarProps {
  isShown: boolean;

  /** Everyone in the voice channels below. */
  states: VoiceState[];

  onClick: () => void;
}

/** Tells that there are people in voice channels further down. */
export const VoiceBar = ({ isShown, states, onClick }: VoiceBarProps) => (
  <ListBar position="bottom" className={styles.bar} isShown={isShown} onClick={onClick}>
    <VoiceNormalIcon size="custom" width={14} height={14} color="currentColor" />

    <Text variant="body-xs/semibold" color="none">
      {intl.formatToPlainString(t.VOICE_CHANNEL_BAR_ACTIVE, { count: states.length })}
    </Text>

    <VoiceAvatars states={states.slice(0, MAX_AVATARS)} size={AVATAR_SIZE} />
  </ListBar>
);

import { intl, t } from '@discord/i18n';
import { Button, VoiceNormalIcon } from 'discord-mana';
import { setVoiceExpanded } from '@/features/channel-list/lib/expandedVoice';
import type { VoiceToggleItem } from '@/features/channel-list/lib/listItems';
import styles from './VoiceToggle.module.css';

interface VoiceToggleProps extends VoiceToggleItem {
  guildId: string;
  height: number;
}

/** Shows all voice channels, also the ones that the user didn't pick, or only the ones with people in them. */
export const VoiceToggle = ({ guildId, isExpanded, height }: VoiceToggleProps) => (
  <li className={styles.row} style={{ height }}>
    <Button
      variant="secondary"
      fullWidth
      icon={VoiceNormalIcon}
      text={intl.string(
        isExpanded ? t.VOICE_CHANNELS_CATEGORY_BUTTON_COLLAPSE : t.VOICE_CHANNELS_CATEGORY_BUTTON_EXPAND,
      )}
      onClick={() => setVoiceExpanded(guildId, !isExpanded)}
    />
  </li>
);

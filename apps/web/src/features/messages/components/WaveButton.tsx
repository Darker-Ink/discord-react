import type { Channel, History } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { messages } from '@discord/settings';
import { Clickable, Text, WELCOME_STICKERS, WelcomeSticker } from 'discord-mana';
import { useCanWave } from '@/features/messages/hooks/useCanWave';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { client } from '@/shared/lib/client';
import styles from './WaveButton.module.css';

const [WAVE] = WELCOME_STICKERS;

interface WaveButtonProps {
  channel: Channel;
  history: History;
}

/** A quick answer to the first message from someone. */
export const WaveButton = ({ channel, history }: WaveButtonProps) => {
  const name = useChannelName(channel);
  const label = intl.formatToPlainString(t.WAVE_TO, { username: name });

  const isShown = messages.use('waveButtons');
  const canWave = useCanWave(channel, history);

  if (!isShown || !canWave) {
    return null;
  }

  return (
    <Clickable className={styles.button} aria-label={label} onClick={() => client.messages.greet(channel.id, WAVE.id)}>
      <WelcomeSticker sticker={WAVE} size={24} isInteracting={false} />

      <Text variant="body-md/medium" className={styles.text}>
        {label}
      </Text>
    </Clickable>
  );
};

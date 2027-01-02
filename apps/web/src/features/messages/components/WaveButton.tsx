import type { Channel, History } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { messages } from '@discord/settings';
import { Button, Clickable, isSystemMessage, Text, WELCOME_STICKERS, WelcomeSticker } from 'discord-mana';
import { useCanWave } from '@/features/messages/hooks/useCanWave';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { client } from '@/shared/lib/client';
import styles from './WaveButton.module.css';

const [WAVE] = WELCOME_STICKERS;

interface WaveButtonProps {
  channel: Channel;
  history: History;
}

/** A quick first message, or the answer to someone's. */
export const WaveButton = ({ channel, history }: WaveButtonProps) => {
  const name = useChannelName(channel);
  const label = intl.formatToPlainString(t.WAVE_TO, { username: name });

  const isShown = messages.use('waveButtons');
  const canWave = useCanWave(channel, history);

  if (!isShown || !canWave) {
    return null;
  }

  const wave = () => client.messages.greet(channel.id, WAVE.id);
  const hasMessage = history.messages.some((message) => !isSystemMessage(message));

  if (!hasMessage) {
    return (
      <div className={styles.large}>
        <WelcomeSticker sticker={WAVE} size={160} isInteracting={false} />
        <Button fullWidth size="md" text={label} onClick={wave} />
      </div>
    );
  }

  return (
    <Clickable className={styles.button} aria-label={label} onClick={wave}>
      <WelcomeSticker sticker={WAVE} size={24} isInteracting={false} />

      <Text variant="body-md/medium" className={styles.text}>
        {label}
      </Text>
    </Clickable>
  );
};

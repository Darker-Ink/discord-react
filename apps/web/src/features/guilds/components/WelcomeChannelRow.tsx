import type { APIGuildWelcomeScreenChannel } from 'discord-api-types/v10';
import { ChevronSmallRightIcon, Clickable, Emoji, Text, tokens } from 'discord-mana';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import type { ChannelSummary } from '@/shared/lib/channels';
import styles from './WelcomeChannelRow.module.css';

interface WelcomeChannelRowProps {
  channel: ChannelSummary;
  welcomeChannel: APIGuildWelcomeScreenChannel;
  onClick: () => void;
}

export const WelcomeChannelRow = ({ channel, welcomeChannel, onClick }: WelcomeChannelRowProps) => {
  const { description, emoji_id: emojiId, emoji_name: emojiName } = welcomeChannel;

  return (
    <Clickable className={styles.row} onClick={onClick}>
      {emojiName ? (
        <Emoji className={styles.icon} emojiId={emojiId} emojiName={emojiName} autoplay />
      ) : (
        <ChannelIcon channel={channel} className={styles.icon} color={tokens.colors.INTERACTIVE_ICON_DEFAULT} />
      )}

      <div className={styles.text}>
        <Text variant="body-md/normal" color="interactive-text-active">
          {description}
        </Text>

        <Text variant="body-xs/normal" color="text-default">
          <ChannelIcon channel={channel} className={styles.channelIcon} size="xxs" />
          <span>{channel.name}</span>
        </Text>
      </div>

      <ChevronSmallRightIcon size="md" color="var(--text-default)" />
    </Clickable>
  );
};

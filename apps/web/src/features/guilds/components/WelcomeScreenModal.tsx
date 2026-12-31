import type { APIGuild, APIGuildWelcomeScreen } from 'discord-api-types/v10';
import { GuildBadge, GuildIcon, Heading, Mask, Modal, Text, type ModalRenderProps } from 'discord-mana';
import type { ChannelSummary } from '@/shared/lib/channels';
import { WelcomeChannelRow } from './WelcomeChannelRow';
import styles from './WelcomeScreenModal.module.css';

interface WelcomeScreenModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name' | 'icon' | 'features' | 'premium_tier' | 'premium_subscription_count'>;
  welcomeScreen: APIGuildWelcomeScreen;

  /** The channels the user can see. */
  channels: ChannelSummary[];

  onOpenChannel?: (channelId: string) => void;
}

/** Shown after joining a server. */
export const WelcomeScreenModal = ({
  guild,
  welcomeScreen,
  channels,
  onOpenChannel,
  ...modalProps
}: WelcomeScreenModalProps) => {
  const { onClose } = modalProps;

  const badgeGuild = {
    id: guild.id,
    features: guild.features,
    premiumTier: guild.premium_tier,
    premiumSubscriberCount: guild.premium_subscription_count ?? 0,
  };

  const openChannel = (channelId: string) => {
    onClose();
    onOpenChannel?.(channelId);
  };

  return (
    <Modal
      {...modalProps}
      title="Explore the Server"
      actions={[{ text: "I'll just look around for now", variant: 'secondary', onClick: onClose }]}
    >
      <div className={styles.header}>
        <Mask mask="svg-mask-squircle" width={64} height={64}>
          <GuildIcon guild={guild} size="Larger" active animate />
        </Mask>

        <Heading className={styles.title} variant="heading-xl/semibold" color="text-default">
          Welcome to <GuildBadge guild={badgeGuild} />
          <strong>{guild.name}</strong>
        </Heading>

        {welcomeScreen.description && (
          <Text className={styles.description} variant="body-sm/normal" color="text-default">
            {welcomeScreen.description}
          </Text>
        )}
      </div>

      <Heading variant="heading-xs/semibold">Top things to do here</Heading>

      <div className={styles.channels}>
        {welcomeScreen.welcome_channels.map((welcomeChannel) => {
          const channel = channels.find(({ id }) => id === welcomeChannel.channel_id);

          return (
            channel && (
              <WelcomeChannelRow
                key={channel.id}
                channel={channel}
                welcomeChannel={welcomeChannel}
                onClick={() => openChannel(channel.id)}
              />
            )
          );
        })}
      </div>
    </Modal>
  );
};

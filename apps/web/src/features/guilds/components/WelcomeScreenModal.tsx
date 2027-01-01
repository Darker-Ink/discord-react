import { Fragment } from 'react';
import { intl, t } from '@discord-react/intl';
import { type APIGuild, type APIGuildWelcomeScreen, type APIGuildWelcomeScreenChannel } from 'discord-api-types/v10';
import { GuildIcon, Heading, Mask, Modal, Text, type ModalRenderProps } from 'discord-mana';
import type { ChannelSummary } from '@/shared/lib/channels';
import { ServerBadge } from './ServerBadge';
import { WelcomeChannelRow } from './WelcomeChannelRow';
import styles from './WelcomeScreenModal.module.css';

interface WelcomeScreenModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name' | 'icon' | 'features'>;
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

  const openChannel = (channelId: string) => {
    onClose();
    onOpenChannel?.(channelId);
  };

  const renderChannel = (welcomeChannel: APIGuildWelcomeScreenChannel) => {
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
  };

  return (
    <Modal
      {...modalProps}
      title={intl.string(t.MEMBER_ACTION_COMPLETE_EMPTY_STATE_CTA)}
      actions={[{ text: intl.string(t.WELCOME_SCREEN_SKIP), variant: 'secondary', onClick: onClose }]}
    >
      <div className={styles.content}>
        <Mask className={styles.icon} mask="svg-mask-squircle" width={64} height={64}>
          <GuildIcon guild={guild} size="Larger" active animate />
        </Mask>

        <Heading className={styles.title} variant="heading-xl/semibold" color="text-default">
          {intl.format(t.WELCOME_SCREEN_TITLE, {
            guildName: guild.name,

            guildNameHook: (name, key) => (
              <Fragment key={key}>
                <ServerBadge className={styles.badge} features={guild.features} />
                <strong>{name}</strong>
              </Fragment>
            ),
          })}
        </Heading>

        {welcomeScreen.description && (
          <Text className={styles.description} variant="body-sm/normal" color="text-default">
            {welcomeScreen.description}
          </Text>
        )}

        <Heading className={styles.heading} variant="heading-xs/semibold">
          {intl.string(t.WELCOME_SCREEN_CHOICE_HEADER)}
        </Heading>

        <div className={styles.channels}>{welcomeScreen.welcome_channels.map(renderChannel)}</div>
      </div>
    </Modal>
  );
};

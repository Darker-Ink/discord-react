import { intl, t } from '@discord/i18n';
import { HeaderBar, XSmallIcon } from 'discord-mana';
import { navigate } from 'wouter/use-browser-location';
import { Conversation } from '@/features/chat';
import { ChannelTypeIcon } from '@/features/chat/components/ChannelTypeIcon';
import { NotificationsButton } from '@/features/chat/components/NotificationsButton';
import { useGuide } from '@/features/server-guide/hooks/useGuide';
import { closeResource, useResourcePanel } from '@/features/server-guide/lib/resourcePanel';
import { ThreadPanelFrame } from '@/features/threads';
import { useChannel } from '@/shared/hooks/useEntities';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './ResourcePanel.module.css';

/** A channel of the guide next to it, from its first message. */
export const ResourcePanel = ({ guildId }: { guildId: string }) => {
  const channel = useChannel(useResourcePanel());
  const { resources } = useGuide(guildId);

  if (!channel) {
    return null;
  }

  const title = resources.find(({ channel_id: id }) => id === channel.id)?.title ?? channel.name;

  return (
    <ThreadPanelFrame kind="guide">
      <section className={styles.panel} aria-label={title ?? undefined}>
        <HeaderBar
          aria-label={intl.string(t.CHANNEL_HEADER_BAR_A11Y_LABEL)}
          toolbar={
            <>
              <NotificationsButton channel={channel} />
              <HeaderBar.Icon icon={XSmallIcon} tooltip={intl.string(t.CLOSE)} onClick={closeResource} />
            </>
          }
        >
          <ChannelTypeIcon channel={channel} />

          <HeaderBar.Title level={2} onClick={() => navigate(getChannelPath(guildId, channel.id))}>
            {title}
          </HeaderBar.Title>
        </HeaderBar>

        <Conversation key={channel.id} channel={channel} messageId={channel.id} isInPanel />
      </section>
    </ThreadPanelFrame>
  );
};

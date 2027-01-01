import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  Clickable,
  ConnectionAverageIcon,
  ConnectionBadIcon,
  ConnectionFineIcon,
  ConnectionUnknownIcon,
  Popout,
  Text,
  Tooltip,
} from 'discord-mana';
import { useRef } from 'react';
import { Link } from 'wouter';
import { useHasVideo } from '@/features/voice/hooks/useHasVideo';
import { getConnectionStatus } from '@/features/voice/lib/connectionStatus';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useGuild } from '@/shared/hooks/useEntities';
import { getChannelPath } from '@/shared/lib/routes';
import { ConnectionDetails } from './ConnectionDetails';
import styles from './ConnectionInfo.module.css';
import { PanelMenu } from './PanelMenu';

const QUALITY_ICONS = {
  fine: ConnectionFineIcon,
  average: ConnectionAverageIcon,
  bad: ConnectionBadIcon,
  unknown: ConnectionUnknownIcon,
};

const formatPing = (ping: number) => {
  return intl.data.formatNumber(ping, {
    style: 'unit',
    unit: 'millisecond',
    maximumFractionDigits: 0,
  });
};

/** How the connection is, and where it goes. A click on the first line tells more. */
export const ConnectionInfo = ({ channel }: { channel: Channel }) => {
  const infoRef = useRef<HTMLDivElement>(null);
  const name = useChannelName(channel);
  const guild = useGuild(channel.guild_id);
  const hasVideo = useHasVideo(channel);

  const { state, quality, ping } = useClientStore('rtcConnections', ({ voice }) => ({
    state: voice?.state ?? 'disconnected',
    quality: voice?.quality ?? 'unknown',
    ping: voice?.pings.at(-1)?.value,
  }));

  const { tone, label } = getConnectionStatus(state, hasVideo);
  const pingText = quality !== 'unknown' && ping !== undefined ? formatPing(ping) : null;
  const QualityIcon = QUALITY_ICONS[quality];
  const { openContextMenu, contextMenu } = useContextMenu((props) => <PanelMenu {...props} />);

  return (
    <div ref={infoRef} className={styles.info}>
      <Popout targetElementRef={infoRef} position="top" renderPopout={() => <ConnectionDetails channel={channel} />}>
        {({ onClick }) => (
          <>
            {state === 'rtc-connected' && (
              <Tooltip text={pingText}>
                <Clickable className={clsx(styles.quality, styles[quality])} onClick={onClick}>
                  <QualityIcon size="custom" width={18} height={18} color="currentColor" />
                </Clickable>
              </Tooltip>
            )}

            <div className={styles.lines}>
              <Clickable className={clsx(styles.status, styles[tone])} onClick={onClick}>
                <Text className={styles.statusText} variant="body-md/medium" color="currentColor">
                  {intl.string(label)}
                </Text>

                <Text className={styles.hoverText} variant="body-md/medium" color="currentColor" aria-hidden>
                  {intl.string(hasVideo ? t.E2EE_VIDEO_DETAILS : t.E2EE_VOICE_DETAILS)}
                </Text>
              </Clickable>

              <Link
                className={styles.place}
                href={getChannelPath(channel.guild_id, channel.id)}
                onContextMenu={openContextMenu}
              >
                <Text variant="body-xs/medium" color="text-subtle" lineClamp={1}>
                  {guild ? `${name} / ${guild.name}` : name}
                </Text>
              </Link>
            </div>
          </>
        )}
      </Popout>

      {contextMenu}
    </div>
  );
};

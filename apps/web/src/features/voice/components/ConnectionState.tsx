import { DiscordURL, getAveragePing, HelpArticle, type Channel, type RtcState } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { useIsEncrypted } from '@/features/voice/hooks/useIsEncrypted';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './VoiceDetails.module.css';
import { PingGraph } from './PingGraph';
import { SecureBanner } from './SecureBanner';

/** In milliseconds. From here on people notice it. */
const BAD_PING = 250;

/** In percent. */
const BAD_LOSS = 10;

const getStateText = (state: RtcState): ReactNode => {
  if (state === 'ice-checking' || state === 'dtls-connecting') {
    return intl.format(t.RTC_CONNECTION_STATE_CHECKING_ROUTE, { url: helpArticle(HelpArticle.VoiceConnection) });
  }

  switch (state) {
    case 'awaiting-endpoint':
      return intl.format(t.RTC_CONNECTION_STATE_AWAITING_ENDPOINT, { url: DiscordURL.Status });

    case 'connecting':
      return intl.string(t.RTC_CONNECTION_STATE_CONNECTING);

    case 'authenticating':
      return intl.string(t.RTC_CONNECTION_STATE_AUTHENTICATING);

    case 'rtc-connecting':
      return intl.string(t.RTC_CONNECTION_STATE_SENDING);

    case 'no-route':
      return intl.format(t.RTC_CONNECTION_STATE_NO_ROUTE, { url: helpArticle(HelpArticle.VoiceConnection) });

    default:
      return intl.string(t.RTC_CONNECTION_STATE_DISCONNECTED);
  }
};

const Pings = () => {
  const isDeveloper = useDeveloperMode();
  const pings = useClientStore('rtcConnections', ({ voice }) => voice?.pings) ?? [];
  const hostname = useClientStore('rtcConnections', ({ voice }) => voice?.hostname);
  const lossRate = useClientStore('rtcConnections', ({ voice }) => voice?.lossRate) ?? null;
  const averagePing = getAveragePing(pings) ?? 0;
  const url = helpArticle(HelpArticle.VoiceTroubleshooting);
  const lastPing = pings.at(-1)?.value;

  return (
    <>
      {isDeveloper && (
        <div>
          <PingGraph pings={pings} />

          <Text variant="body-sm/semibold" color="text-default" selectable>
            {hostname?.split('.')[0]}
          </Text>
        </div>
      )}

      <div>
        <Text variant="body-xs/normal" color="text-default" selectable>
          {intl.format(t.RTC_CONNECTION_STATE_RTC_CONNECTED_AVERAGE_PING, { averagePing: averagePing.toFixed(0) })}
        </Text>

        {lastPing !== undefined && (
          <Text variant="body-xs/normal" color="text-default" selectable>
            {intl.format(t.RTC_CONNECTION_STATE_RTC_CONNECTED_LAST_PING, { lastPing: lastPing.toFixed(0) })}
          </Text>
        )}

        {lossRate !== null && (
          <Text variant="body-xs/normal" color="text-default" selectable>
            {intl.format(t.RTC_CONNECTION_STATE_RTC_CONNECTED_LOSS_VALUE, { outboundLossRate: lossRate.toFixed(1) })}
          </Text>
        )}
      </div>

      <Text variant="body-xs/normal" color="text-muted">
        {lossRate === null
          ? intl.format(t.RTC_CONNECTION_STATE_RTC_CONNECTED_DETAILS, { badPing: BAD_PING, url })
          : intl.format(t.RTC_CONNECTION_STATE_RTC_CONNECTED_DETAILS_WITH_LOSS, {
              badPing: BAD_PING,
              badLossRate: BAD_LOSS,
              url,
            })}
      </Text>
    </>
  );
};

/** How well the connection works, or what it waits for. */
export const ConnectionState = ({ channel }: { channel: Channel }) => {
  const state = useClientStore('rtcConnections', ({ voice }) => voice?.state ?? 'disconnected');
  const isEncrypted = useIsEncrypted(channel);

  return (
    <div className={styles.content}>
      {state === 'rtc-connected' ? (
        <Pings />
      ) : (
        <Text tag="p" variant="body-sm/normal" color="text-muted">
          {getStateText(state)}
        </Text>
      )}

      <SecureBanner text={intl.string(isEncrypted ? t.E2EE_END_TO_END_ENCRYPTED : t.SECURE_CONNECTION)} />
    </div>
  );
};

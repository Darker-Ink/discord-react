import type { RtcState } from '@discord/core';
import { t, type PlainMessage } from '@discord/i18n';

interface ConnectionStatus {
  tone: 'good' | 'busy' | 'bad';
  label: PlainMessage;
}

const STATUSES: Record<RtcState, ConnectionStatus> = {
  'awaiting-endpoint': { tone: 'busy', label: t.CONNECTION_STATUS_WAITING_FOR_VOICE_SERVER },
  connecting: { tone: 'busy', label: t.CONNECTION_STATUS_CONNECTING },
  authenticating: { tone: 'busy', label: t.CONNECTION_STATUS_AUTHENTICATING },
  'rtc-connecting': { tone: 'busy', label: t.CONNECTION_STATUS_RTC_CONNECTING },
  'ice-checking': { tone: 'busy', label: t.CONNECTION_STATUS_CHECKING_ROUTE },
  'dtls-connecting': { tone: 'busy', label: t.CONNECTION_STATUS_DTLS_CONNECTING },
  'rtc-connected': { tone: 'good', label: t.CONNECTION_STATUS_VOICE_CONNECTED },
  'no-route': { tone: 'bad', label: t.CONNECTION_STATUS_NO_ROUTE_FOUND },
  'rtc-disconnected': { tone: 'bad', label: t.CONNECTION_STATUS_RTC_DISCONNECTED },
  disconnected: { tone: 'bad', label: t.CONNECTION_STATUS_DISCONNECTED },
};

/** What the panel says about the connection to the voice server. `hasVideo` is whether someone has their camera on. */
export const getConnectionStatus = (state: RtcState, hasVideo: boolean): ConnectionStatus => {
  return state === 'rtc-connected' && hasVideo
    ? { tone: 'good', label: t.CONNECTION_STATUS_VIDEO_CONNECTED }
    : STATUSES[state];
};

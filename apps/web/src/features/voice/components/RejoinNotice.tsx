import { intl, t } from '@discord/i18n';
import { GlobalBanner } from 'discord-mana';
import { joinVoice } from '@/features/voice/lib/joinVoice';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** Offers the way back into a call, which another device or the last time the app was closed ended. */
export const RejoinNotice = () => {
  const offer = useClientStore('rtcConnections', (state) => state.rejoinOffer);
  const channel = useChannel(offer?.channelId ?? null);

  if (!offer) {
    return null;
  }

  const actions = {
    primaryAction: {
      text: intl.string(t.RECONNECT),
      onClick: () => channel && joinVoice(channel),
    },
    onDismiss: () => client.voice.dismissRejoinOffer(),
  };

  return offer.reason === 'other-device' ? (
    <GlobalBanner
      variant="status"
      type="warning"
      role="alert"
      message={intl.string(t.NOTICE_CONNECTION_CONFLICT)}
      {...actions}
    />
  ) : (
    <GlobalBanner
      variant="status"
      type="connected"
      role="status"
      leadingAccessory="voice"
      message={intl.string(t.NOTICE_VOICE_CONNECTED_LAST_SESSION)}
      {...actions}
    />
  );
};

import { intl, t } from '@discord/i18n';
import { GlobalBanner } from 'discord-mana';
import { joinVoice } from '@/features/voice/lib/joinVoice';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** The user joined a call on another device, which ended the one here. */
export const TakenOverNotice = () => {
  const channelId = useClientStore('rtcConnections', (state) => state.takenOverChannelId);
  const channel = useChannel(channelId);

  return (
    channelId !== null && (
      <GlobalBanner
        variant="status"
        type="warning"
        role="alert"
        message={intl.string(t.NOTICE_CONNECTION_CONFLICT)}
        primaryAction={{
          text: intl.string(t.RECONNECT),
          onClick: () => channel && joinVoice(channel),
        }}
        onDismiss={() => client.voice.dismissTakenOver()}
      />
    )
  );
};

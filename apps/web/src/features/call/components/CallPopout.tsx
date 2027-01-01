import { ChannelType, type Channel } from '@discord/core';
import { useEffect } from 'react';
import { useIsInCall } from '@/features/call/hooks/useIsInCall';
import { CALL_WINDOW, closeCallPopout } from '@/features/call/lib/callWindows';
import { PopoutWindow } from '@/features/popout-windows';
import { StageScreen } from '@/features/stages';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useChannel } from '@/shared/hooks/useEntities';
import { CallScreen } from './CallScreen';

const OpenCall = ({ channel }: { channel: Channel }) => {
  const Screen = channel.type === ChannelType.GuildStageVoice ? StageScreen : CallScreen;

  return (
    <PopoutWindow windowKey={CALL_WINDOW} title={useChannelName(channel)}>
      <Screen channel={channel} messageId={null} />
    </PopoutWindow>
  );
};

/** The user's call in its own window. It closes with the call. */
export const CallPopout = ({ channelId }: { channelId: string }) => {
  const channel = useChannel(channelId);
  const isOpen = useIsInCall(channelId) && channel !== undefined;

  useEffect(() => {
    if (!isOpen) {
      closeCallPopout();
    }
  }, [isOpen]);

  return isOpen && <OpenCall channel={channel} />;
};

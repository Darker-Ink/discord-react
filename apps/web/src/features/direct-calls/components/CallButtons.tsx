import { ChannelType, isBlocked, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { HeaderBar, PhoneCallIcon, VideoIcon } from 'discord-mana';
import { useCallShortcut } from '@/features/direct-calls/hooks/useCallShortcut';
import { useCallState } from '@/features/direct-calls/hooks/useCallState';
import { joinCall, startCall } from '@/features/direct-calls/lib/startCall';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useUser } from '@/shared/hooks/useEntities';
import { isProvisional } from '@/shared/lib/names';

/** The header buttons of a DM or group that start or join its call. */
export const CallButtons = ({ channel }: { channel: Channel }) => {
  const { id, type } = channel;
  const userId = type === ChannelType.DM ? channel.recipient_ids?.[0] : undefined;
  const user = useUser(userId);
  const isUserBlocked = useClientStore('relationships', (state) => userId !== undefined && isBlocked(state, userId));
  const { isActive, isUnavailable, isJoined, mode } = useCallState(id);

  const getProblem = () => {
    if (user && isProvisional(user)) {
      return t.CALL_UNAVAILABLE_PROVISIONAL_USER_2;
    }

    return isUserBlocked ? t.CALL_UNAVAILABLE_BLOCKED_USERS : null;
  };

  const problem = getProblem();

  const press = ({ shiftKey }: { shiftKey: boolean }, video: boolean) => {
    if (isActive) {
      joinCall(id, { video });
    } else {
      void startCall(channel, { video, isQuiet: shiftKey });
    }
  };

  // With Shift nobody is called, like with the buttons.
  useCallShortcut('start', (event) => {
    if (problem === null && !isUnavailable && !isJoined && !user?.bot) {
      press(event, false);
    }
  });

  if (isJoined || user?.bot) {
    return null;
  }

  return (
    <>
      <HeaderBar.Icon
        icon={PhoneCallIcon}
        tooltip={intl.string(
          problem ?? (isUnavailable ? t.CALL_UNAVAILABLE : isActive ? t.JOIN_VOICE_CALL : t.START_VOICE_CALL),
        )}
        disabled={problem !== null || isUnavailable}
        onClick={(event) => press(event, false)}
      />

      {(!isActive || mode === 'video') && (
        <HeaderBar.Icon
          icon={VideoIcon}
          tooltip={intl.string(problem ?? (isActive ? t.JOIN_VIDEO_CALL : t.START_VIDEO_CALL))}
          disabled={problem !== null || isUnavailable}
          onClick={(event) => press(event, true)}
        />
      )}
    </>
  );
};

import { intl, t } from '@discord/i18n';
import { PhoneCallIcon, VideoIcon, XSmallIcon } from 'discord-mana';
import { CallActionButton } from '@/features/call';
import { useCallShortcut } from '@/features/direct-calls/hooks/useCallShortcut';
import { useCameraCount } from '@/features/direct-calls/hooks/useCameraCount';
import { joinCall } from '@/features/direct-calls/lib/startCall';
import { CameraMenu, voiceModals } from '@/features/voice';
import { client } from '@/shared/lib/client';

interface JoinCallButtonsProps {
  channelId: string;

  hasVideoButton: boolean;

  /** Someone calls the user, so there's a button to turn it down. */
  isRinging: boolean;

  /** To turn it down comes first in the window of a call, and last over the call itself. */
  isDismissFirst?: boolean;

  onJoin?: () => void;
}

/** Joins a call of a DM or group, or turns it down. */
export const JoinCallButtons = ({
  channelId,
  hasVideoButton,
  isRinging,
  isDismissFirst = false,
  onJoin,
}: JoinCallButtonsProps) => {
  const cameraCount = useCameraCount();

  const join = (video: boolean) => {
    joinCall(channelId, { video });
    onJoin?.();
  };

  useCallShortcut('accept', () => join(false));

  const dismiss = isRinging && (
    <CallActionButton
      label={intl.string(t.DISMISS)}
      Icon={XSmallIcon}
      color="leave"
      onClick={() => void client.calls.stopRinging(channelId)}
    />
  );

  return (
    <>
      {isDismissFirst && dismiss}

      {hasVideoButton && (
        <CallActionButton
          label={intl.string(t.JOIN_VIDEO_CALL)}
          Icon={VideoIcon}
          color="join"
          isUnavailable={cameraCount === 0}
          menuLabel={intl.string(t.MORE_CAMERA_OPTIONS)}
          renderMenu={cameraCount > 1 ? ({ onClose }) => <CameraMenu onClose={onClose} /> : undefined}
          onClick={() => (cameraCount === 0 ? void voiceModals.cameraUnavailable.open() : join(true))}
        />
      )}

      <CallActionButton
        label={intl.string(t.JOIN_CALL)}
        Icon={PhoneCallIcon}
        color="join"
        onClick={() => join(false)}
      />

      {!isDismissFirst && dismiss}
    </>
  );
};

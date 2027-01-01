import { intl, t } from '@discord/i18n';
import { MicrophoneDenyIcon } from 'discord-mana';
import { InputMenu, toggleMute, useOwnAudio } from '@/features/voice';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { MICROPHONE } from '@/shared/lib/iconAnimations';
import { useDeviceNotice } from '@/features/account-panel/hooks/useDeviceNotice';
import { AudioControl } from './AudioControl';
import { PushToTalkDot } from './PushToTalkDot';

export const MicrophoneControl = () => {
  const { isMuted, state } = useOwnAudio();
  const isPushToTalk = useClientStore('voiceSettings', ({ settings }) => settings.inputMode === 'push-to-talk');
  const isConnected = useClientStore('ownVoice', ({ channelId }) => channelId !== null);
  const notice = useDeviceNotice('input');

  const getTooltip = () => {
    if (state?.suppress) {
      return t.SUPPRESSED;
    }

    if (state?.mute) {
      return t.SERVER_MUTED_DIALOG_TITLE;
    }

    return isMuted ? t.UNMUTE : t.MUTE;
  };

  return (
    <AudioControl
      animation={MICROPHONE}
      isOff={isMuted}
      label={intl.string(t.MUTE)}
      tooltip={{ text: intl.string(getTooltip()) }}
      lockedIcon={state?.mute || state?.suppress ? MicrophoneDenyIcon : undefined}
      optionsLabel={intl.string(t.ACCOUNT_INPUT_OPTIONS)}
      optionsTooltip={
        notice === undefined
          ? undefined
          : {
              text: intl.formatToPlainString(t.ACCOUNT_INPUT_DEVICE_CHANGED, { inputDeviceName: notice }),
              variant: 'positive',
              forceOpen: true,
            }
      }
      onToggle={toggleMute}
      renderOptions={(props) => <InputMenu {...props} />}
    >
      {isPushToTalk && isConnected && <PushToTalkDot />}
    </AudioControl>
  );
};

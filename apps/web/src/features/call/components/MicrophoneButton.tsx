import { intl, t } from '@discord/i18n';
import { MicrophoneDenyIcon } from 'discord-mana';
import { AudioMenu, toggleMute, useOwnAudio } from '@/features/voice';
import { useToggleIcon } from '@/shared/hooks/useAnimatedIcon';
import { MICROPHONE } from '@/shared/lib/iconAnimations';
import { TrayButton } from './TrayButton';

/** Turns the user's microphone on and off. Its menu has the headphones too. */
export const MicrophoneButton = () => {
  const { isMuted, state } = useOwnAudio();
  const isLocked = Boolean(state?.mute || state?.suppress);
  const { icon, hoverProps } = useToggleIcon(MICROPHONE, !isMuted);

  const getLabel = () => {
    if (state?.suppress) {
      return t.SUPPRESSED;
    }

    return state?.mute ? t.SERVER_MUTED_DIALOG_TITLE : isMuted ? t.UNMUTE : t.MUTE;
  };

  return (
    <TrayButton
      label={intl.string(getLabel())}
      icon={isLocked ? <MicrophoneDenyIcon size="custom" color="currentColor" /> : icon}
      color={isMuted ? 'red' : undefined}
      onClick={toggleMute}
      menu={{ label: intl.string(t.MORE_MICROPHONE_OPTIONS), spacing: 8, render: (props) => <AudioMenu {...props} /> }}
      {...hoverProps}
    />
  );
};

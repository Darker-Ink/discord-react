import { intl, t } from '@discord/i18n';
import { HeadphonesDenyIcon } from 'discord-mana';
import { useDeviceNotice } from '@/features/account-panel/hooks/useDeviceNotice';
import { OutputMenu, toggleDeafen, useOwnAudio } from '@/features/voice';
import { HEADPHONES } from '@/shared/lib/iconAnimations';
import { AudioControl } from './AudioControl';

export const HeadphonesControl = () => {
  const { isDeafened, state } = useOwnAudio();
  const notice = useDeviceNotice('output');

  const getTooltip = () => {
    if (state?.deaf) {
      return t.SERVER_DEAFENED_DIALOG_TITLE;
    }

    return isDeafened ? t.UNDEAFEN : t.DEAFEN;
  };

  return (
    <AudioControl
      animation={HEADPHONES}
      isOff={isDeafened}
      label={intl.string(t.DEAFEN)}
      tooltip={{ text: intl.string(getTooltip()) }}
      lockedIcon={state?.deaf ? HeadphonesDenyIcon : undefined}
      optionsLabel={intl.string(t.ACCOUNT_OUTPUT_OPTIONS)}
      optionsTooltip={
        notice === undefined
          ? undefined
          : {
              text: intl.formatToPlainString(t.ACCOUNT_OUTPUT_DEVICE_CHANGED, { outputDeviceName: notice }),
              variant: 'positive',
              forceOpen: true,
            }
      }
      onToggle={toggleDeafen}
      renderOptions={(props) => <OutputMenu {...props} />}
    />
  );
};

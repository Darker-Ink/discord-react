import { intl, t } from '@discord/i18n';
import { InlineNotice, Slider, Stack } from 'discord-mana';
import { applyInputProfile } from '@discord/core';
import { useMicrophoneLevel } from '@/features/settings/pages/voice-and-video/hooks/useMicrophoneLevel';
import { useIsMicrophoneAllowed } from '@/features/settings/pages/voice-and-video/hooks/useIsMicrophoneAllowed';
import { voiceSetting } from '@/features/settings/pages/voice-and-video/lib/voiceSetting';
import { SILENCE } from '@/features/voice';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** The microphone isn't opened for someone who only scrolls past. */
const OPEN_DELAY = 1000;

const threshold = voiceSetting('threshold');

/** From when on others hear the user, over how loud they are right now. */
export const InputSensitivity = () => {
  const isAllowed = useIsMicrophoneAllowed();
  const level = useMicrophoneLevel({ isOn: isAllowed, isHeard: false, delay: OPEN_DELAY });

  const isDisabled = useClientStore('voiceSettings', ({ settings }) => {
    return applyInputProfile(settings).inputMode !== 'voice-activity';
  });

  const allow = async () => {
    // Nothing more to say when they don't want to.
    const test = await client.voice.testMicrophone(() => undefined, { isHeard: false }).catch(() => null);

    test?.stop();
    await client.voice.loadDevices();
  };

  return (
    <Stack gap={8}>
      <Slider
        label={intl.string(t.FORM_LABEL_INPUT_SENSITIVTY)}
        description={intl.string(t.USER_SETTINGS_INPUT_SENSITIVTY_MANUAL_DESCRIPTION)}
        disabled={isDisabled}
        minValue={SILENCE}
        maxValue={0}
        defaultValue={threshold.useValue()}
        onChangeEnd={threshold.setValue}
        formatValue={(value) => `${value.toFixed(0)}dB`}
        fillColor="var(--yellow-300)"
        barColor="var(--green-360)"
        level={isDisabled ? 0 : level - SILENCE}
      />

      {!isAllowed && (
        <InlineNotice
          type="warning"
          role="status"
          message={intl.format(t.FORM_WARNING_INPUT_SENSITIVTY, { onEnableClick: () => void allow() })}
        />
      )}
    </Stack>
  );
};

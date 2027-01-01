import { applyInputProfile } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { InlineNotice, Stack } from 'discord-mana';
import { useMicrophoneLevel } from '@/features/settings/pages/voice-and-video/hooks/useMicrophoneLevel';
import { useIsMicrophoneAllowed } from '@/features/settings/pages/voice-and-video/hooks/useIsMicrophoneAllowed';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { AutomaticSensitivity } from './AutomaticSensitivity';
import { SensitivitySlider } from './SensitivitySlider';

/** The microphone isn't opened for someone who only scrolls past. */
const OPEN_DELAY = 1000;

const allow = async () => {
  // Nothing more to say when they don't want to.
  const test = await client.voice.testMicrophone(() => undefined, { isHeard: false }).catch(() => null);

  test?.stop();
  await client.voice.loadDevices();
};

/** From when on others hear the user. */
export const InputSensitivity = () => {
  const isAllowed = useIsMicrophoneAllowed();
  const { level, isSpeaking } = useMicrophoneLevel({ isOn: isAllowed, isHeard: false, delay: OPEN_DELAY });

  const isDisabled = useClientStore('voiceSettings', ({ settings }) => {
    return applyInputProfile(settings).inputMode !== 'voice-activity';
  });

  const notice = !isAllowed && (
    <InlineNotice
      type="warning"
      role="status"
      message={intl.format(t.FORM_WARNING_INPUT_SENSITIVTY, { onEnableClick: () => void allow() })}
    />
  );

  if (client.voice.hasAutomaticThreshold) {
    return (
      <AutomaticSensitivity level={level} isSpeaking={isSpeaking} isDisabled={isDisabled}>
        {notice}
      </AutomaticSensitivity>
    );
  }

  return (
    <Stack gap={8}>
      <SensitivitySlider isLabelHidden={false} level={level} isDisabled={isDisabled} />
      {notice}
    </Stack>
  );
};

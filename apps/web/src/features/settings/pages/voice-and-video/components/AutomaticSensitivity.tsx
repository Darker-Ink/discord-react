import { intl, t } from '@discord/i18n';
import { HiddenVisually, Stack, Switch } from 'discord-mana';
import { useId, type ReactNode } from 'react';
import { voiceSetting } from '@/features/settings/pages/voice-and-video/lib/voiceSetting';
import { SensitivitySlider } from './SensitivitySlider';
import { SpeakingMeter } from './SpeakingMeter';

const isAutomatic = voiceSetting('isThresholdAutomatic');

interface AutomaticSensitivityProps {
  /** How loud the user is right now, in decibels. */
  level: number;

  /** Others would hear them. */
  isSpeaking: boolean;

  isDisabled: boolean;

  /** Below the rest. */
  children: ReactNode;
}

/** Finds out by itself from when on others hear the user, or lets them choose it. */
export const AutomaticSensitivity = ({ level, isSpeaking, isDisabled, children }: AutomaticSensitivityProps) => {
  const labelId = useId();
  const descriptionId = useId();
  const isOn = isAutomatic.useValue();

  const description = intl.string(
    isOn ? t.USER_SETTINGS_INPUT_SENSITIVTY_AUTO_DESCRIPTION : t.USER_SETTINGS_INPUT_SENSITIVTY_MANUAL_DESCRIPTION,
  );

  return (
    <fieldset aria-describedby={descriptionId}>
      <HiddenVisually tag="legend" id={labelId}>
        {intl.string(t.FORM_LABEL_INPUT_SENSITIVITY_FIELD_SET)}
      </HiddenVisually>

      <HiddenVisually id={descriptionId}>{description}</HiddenVisually>

      <Stack gap={8}>
        <Switch
          label={intl.string(t.FORM_LABEL_AUTO_INPUT_SENSITIVTY)}
          description={description}
          disabled={isDisabled}
          checked={isOn}
          onChange={isAutomatic.setValue}
        />

        {isOn ? (
          <SpeakingMeter
            isSpeaking={isSpeaking}
            isDisabled={isDisabled}
            labelledBy={labelId}
            describedBy={descriptionId}
          />
        ) : (
          <SensitivitySlider isLabelHidden level={level} isDisabled={isDisabled} />
        )}

        {children}
      </Stack>
    </fieldset>
  );
};

import { intl, t } from '@discord/i18n';
import { Slider } from 'discord-mana';
import { voiceSetting } from '@/features/settings/pages/voice-and-video/lib/voiceSetting';
import { SILENCE } from '@/features/voice';

const threshold = voiceSetting('threshold');

interface SensitivitySliderProps {
  /** How loud the user is right now, in decibels. */
  level: number;

  isDisabled: boolean;

  /** Something else already says what it's for. */
  isLabelHidden: boolean;
}

/** From when on others hear the user, over how loud they are right now. */
export const SensitivitySlider = ({ level, isDisabled, isLabelHidden }: SensitivitySliderProps) => (
  <Slider
    label={intl.string(t.FORM_LABEL_INPUT_SENSITIVTY)}
    hideLabel={isLabelHidden}
    description={isLabelHidden ? undefined : intl.string(t.USER_SETTINGS_INPUT_SENSITIVTY_MANUAL_DESCRIPTION)}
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
);

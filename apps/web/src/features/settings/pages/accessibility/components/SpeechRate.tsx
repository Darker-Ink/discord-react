import { intl, t } from '@discord-react/intl';
import { accessibility } from '@discord-react/settings';
import { Button, PauseIcon, PlayIcon, Slider, Stack, type SliderMark } from 'discord-mana';
import { useEffect, useState } from 'react';
import { speak, stopSpeaking } from '@/shared/lib/speak';

const MIN = 0;
const MAX = 10;
const STEPS_PER_UNIT = 4;

const RATES = Array.from({ length: MAX * STEPS_PER_UNIT + 1 }, (_, index) => index / STEPS_PER_UNIT);

const getMark = (value: number): SliderMark => {
  switch (value) {
    case MIN:
      return { value, label: intl.string(t.ACCESSIBILITY_SETTINGS_TTS_RATE_SLOWER) };

    case MAX:
      return { value, label: intl.string(t.ACCESSIBILITY_SETTINGS_TTS_RATE_FASTER) };

    case accessibility.settings.speechRate.default:
      return { value, label: 'x1.0' };

    default:
      return { value, label: Number.isInteger(value) ? '' : undefined };
  }
};

const PreviewButton = () => {
  const [isPlaying, setPlaying] = useState(false);

  useEffect(() => stopSpeaking, []);

  const toggle = () => {
    if (isPlaying) {
      stopSpeaking();
      setPlaying(false);
    } else {
      setPlaying(true);
      speak(intl.string(t.ACCESSIBILITY_SETTINGS_TTS_RATE_TEST), { onEnd: () => setPlaying(false) });
    }
  };

  return <Button size="sm" text={intl.string(t.PREVIEW)} icon={isPlaying ? PauseIcon : PlayIcon} onClick={toggle} />;
};

/** How fast messages are read out, with a button to hear it. */
export const SpeechRate = () => (
  <Stack gap={16}>
    <Slider
      label={intl.string(t.ACCESSIBILITY_SETTINGS_TTS_RATE_LABEL)}
      description={intl.string(t.ACCESSIBILITY_SETTINGS_TTS_RATE_DESCRIPTION)}
      marks={RATES.map(getMark)}
      defaultValue={accessibility.use('speechRate')}
      defaultMark={accessibility.settings.speechRate.default}
      snapToMarks
      minValue={MIN}
      maxValue={MAX}
      onChangeEnd={(rate) => accessibility.set('speechRate', rate)}
      formatValue={(rate) => `x${rate.toFixed(2)}`}
    />

    <PreviewButton />
  </Stack>
);

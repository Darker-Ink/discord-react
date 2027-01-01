import { intl, t } from '@discord/i18n';
import { category, custom, split } from '@/features/settings/lib/nodes/define';
import { MicrophoneSelect, SpeakerSelect } from '@/features/settings/pages/voice-and-video/components/DeviceSelects';
import { MicrophoneTest } from '@/features/settings/pages/voice-and-video/components/MicrophoneTest';
import { voiceSetting } from './voiceSetting';
import { volumeSlider } from './volumeSlider';

const MAX_OUTPUT_VOLUME = 200;

const devices = split({
  key: 'voice_input_output_device_split',
  items: [
    custom({ key: 'voice_microphone_input_select', Component: MicrophoneSelect }),
    custom({ key: 'voice_speakers_output_select', Component: SpeakerSelect }),
  ],
});

const volumes = split({
  key: 'voice_input_output_volume_split',
  items: [
    volumeSlider({
      key: 'voice_input_volume_setting',
      title: t.FORM_LABEL_MICROPHONE_VOLUME,
      volume: voiceSetting('inputVolume'),
      isLive: true,
    }),
    volumeSlider({
      key: 'voice_output_volume_setting',
      title: t.FORM_LABEL_SPEAKER_VOLUME,
      volume: voiceSetting('outputVolume'),
      max: MAX_OUTPUT_VOLUME,
      isLive: true,
    }),
  ],
});

const microphoneTest = custom({
  key: 'voice_microphone_test_setting',
  getSearchTerms: () => [intl.string(t.INPUT_SEARCH_TERM_MICROPHONE)],
  Component: MicrophoneTest,
});

export const voiceCategory = category({
  key: 'voice_category',
  title: t.VOICE,

  getSearchTerms: () =>
    [
      t.FORM_LABEL_INPUT_DEVICE,
      t.INPUT_SEARCH_TERM_MICROPHONE,
      t.FORM_LABEL_OUTPUT_DEVICE,
      t.OUTPUT_SEARCH_TERM_SPEAKERS,
      t.OUTPUT_SEARCH_TERM_HEADPHONES,
      t.FORM_LABEL_OUTPUT_VOLUME,
      t.FORM_LABEL_MICROPHONE_VOLUME,
      t.FORM_LABEL_SPEAKER_VOLUME,
    ].map((message) => intl.string(message)),

  items: [devices, volumes, microphoneTest],
});

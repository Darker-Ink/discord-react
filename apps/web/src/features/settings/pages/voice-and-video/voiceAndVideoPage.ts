import { t } from '@discord/i18n';
import { MicrophoneIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';
import { useVoiceMenu } from './hooks/useVoiceMenu';
import { advancedCategory } from './lib/advanced';
import { cameraCategory } from './lib/camera';
import { inputProfileCategory } from './lib/inputProfile';
import { soundboardCategory } from './lib/soundboard';
import { soundsCategory } from './lib/sounds';
import { streamingCategory } from './lib/streaming';
import { voiceCategory } from './lib/voice';

export const voiceAndVideoPage = page({
  key: 'voice_and_video_panel',
  title: t.VOICE_AND_VIDEO,
  icon: MicrophoneIcon,
  useMenu: useVoiceMenu,
  items: [
    voiceCategory,
    inputProfileCategory,
    cameraCategory,
    streamingCategory,
    soundsCategory,
    soundboardCategory,
    advancedCategory,
  ],
});

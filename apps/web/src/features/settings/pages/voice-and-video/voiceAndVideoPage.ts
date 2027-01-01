import { t } from '@discord-react/intl';
import { MicrophoneIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';

export const voiceAndVideoPage = page({
  key: 'voice_and_video_panel',
  title: t.VOICE_AND_VIDEO,
  icon: MicrophoneIcon,
  items: [],
});

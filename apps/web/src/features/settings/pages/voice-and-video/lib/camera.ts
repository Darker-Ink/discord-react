import { intl, t } from '@discord/i18n';
import { category, custom, toggle } from '@/features/settings/lib/nodes/define';
import { accountSetting } from '@/features/settings/lib/values';
import { CameraTest } from '@/features/settings/pages/voice-and-video/components/CameraTest';
import { CameraSelect } from '@/features/settings/pages/voice-and-video/components/DeviceSelects';

export const cameraCategory = category({
  key: 'camera_category',
  title: t.CAMERA,

  items: [
    custom({
      key: 'camera_video_preview',
      getSearchTerms: () => [intl.string(t.TEST_VIDEO)],
      Component: CameraTest,
    }),
    toggle({
      key: 'camera_preview_preference',
      title: t.CAMERA_PREVIEW_ALWAYS_PREVIEW,
      description: t.CAMERA_PREVIEW_ALWAYS_PREVIEW_NOTE,
      ...accountSetting('alwaysPreviewVideo'),
    }),
    custom({
      key: 'camera_selection_setting',
      getSearchTerms: () => [intl.string(t.CAMERA_PREVIEW_CAMERA)],
      Component: CameraSelect,
    }),
  ],
});

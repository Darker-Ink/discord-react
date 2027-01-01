import { defineModal } from '@/features/modals';

export const selectVoiceChannel = defineModal(() =>
  import('@/features/settings/pages/system/components/keybinds/SelectVoiceChannelModal').then(
    (module) => module.SelectVoiceChannelModal,
  ),
);

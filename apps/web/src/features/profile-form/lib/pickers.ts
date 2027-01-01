import { defineModal } from '@/features/modals';

/** What's picked in them goes into the draft of the profile. */
const pickers = {
  nameStyles: defineModal(() =>
    import('@/features/profile-editor/components/pickers/styles/NameStylesPicker').then(
      (module) => module.NameStylesPicker,
    ),
  ),

  decorations: defineModal(() =>
    import('@/features/profile-editor/components/pickers/DecorationPicker').then((module) => module.DecorationPicker),
  ),

  nameplates: defineModal(() =>
    import('@/features/profile-editor/components/pickers/NameplatePicker').then((module) => module.NameplatePicker),
  ),

  effects: defineModal(() =>
    import('@/features/profile-editor/components/pickers/EffectPicker').then((module) => module.EffectPicker),
  ),

  frames: defineModal(() =>
    import('@/features/profile-editor/components/pickers/FramePicker').then((module) => module.FramePicker),
  ),
};

export const openNameStyles = (guildId: string | null) => pickers.nameStyles.open({ guildId });
export const openDecorations = (guildId: string | null) => pickers.decorations.open({ guildId });
export const openNameplates = (guildId: string | null) => pickers.nameplates.open({ guildId });
export const openEffects = (guildId: string | null) => pickers.effects.open({ guildId });
export const openFrames = (guildId: string | null) => pickers.frames.open({ guildId });

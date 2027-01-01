import { intl, t } from '@discord/i18n';
import type { ProfileForm } from '@/features/settings/pages/profiles/hooks/useProfileForm';
import { isEquipped } from '@/features/settings/pages/profiles/lib/isEquipped';
import {
  openDecorations,
  openEffects,
  openFrames,
  openNameplates,
} from '@/features/settings/pages/profiles/lib/pickers';
import { ChangeRemoveSection } from './ChangeRemoveSection';

const SECTIONS = [
  {
    field: 'avatarDecoration',
    title: t.USER_SETTINGS_AVATAR_DECORATION,
    changeText: t.USER_SETTINGS_CHANGE_AVATAR_DECORATION,
    removeText: t.USER_SETTINGS_REMOVE_AVATAR_DECORATION,
    open: openDecorations,
  },
  {
    field: 'nameplate',
    title: t.USER_SETTINGS_NAMEPLATE,
    changeText: t.USER_SETTINGS_COLLECTIBLES_CHANGE_NAMEPLATE,
    removeText: t.USER_SETTINGS_COLLECTIBLES_REMOVE_NAMEPLATE,
    open: openNameplates,
  },
  {
    field: 'effect',
    title: t.USER_SETTINGS_PROFILE_EFFECT,
    changeText: t.USER_SETTINGS_CHANGE_PROFILE_EFFECT,
    removeText: t.USER_SETTINGS_COLLECTIBLES_REMOVE_PROFILE_EFFECT_SHORT,
    open: openEffects,
  },
  {
    field: 'frame',
    title: t.USER_SETTINGS_PROFILE_FRAME,
    changeText: t.USER_SETTINGS_CHANGE_PROFILE_FRAME,
    removeText: t.USER_SETTINGS_COLLECTIBLES_REMOVE_PROFILE_FRAME_SHORT,
    open: openFrames,
  },
] as const;

interface CollectibleSectionsProps {
  form: ProfileForm;
  fields?: readonly (typeof SECTIONS)[number]['field'][];
  isNitro?: boolean;
  isDisabled?: boolean;
}

/** The decoration, nameplate, effect and frame. */
export const CollectibleSections = ({ form, fields, isNitro, isDisabled }: CollectibleSectionsProps) =>
  SECTIONS.filter(({ field }) => !fields || fields.includes(field)).map(
    ({ field, title, changeText, removeText, open }) => (
      <ChangeRemoveSection
        key={field}
        title={intl.string(title)}
        isNitro={isNitro}
        isDisabled={isDisabled}
        changeText={intl.string(changeText)}
        onChange={() => open(form.guildId)}
        removeText={intl.string(form.guildId ? t.USER_SETTINGS_COLLECTIBLES_USE_DEFAULT : removeText)}
        onRemove={isEquipped(form, field) ? () => form.change({ [field]: null }) : undefined}
      />
    ),
  );

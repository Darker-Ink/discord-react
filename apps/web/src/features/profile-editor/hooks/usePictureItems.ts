import { intl, t } from '@discord/i18n';
import type { PictureMenuItem } from '@/features/profile-editor/components/card/PictureMenu';
import { getFieldState, type StyleField } from '@/features/profile-editor/lib/fieldState';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { changeAvatar, changeBanner, removeAvatar } from '@/features/profile-form/lib/changeImages';
import { openDecorations, openEffects, openFrames } from '@/features/profile-form/lib/pickers';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';

interface ClearItem {
  field: StyleField;
  remove: string;
  reset: string;
  onClick?: () => void;
}

/** Takes something off, or goes back to what the main profile has. Only for what's there. */
const getClearItems = (form: ProfileForm, items: ClearItem[]): PictureMenuItem[] => {
  return items.flatMap(({ field, remove, reset, onClick = () => form.change({ [field]: null }) }) => {
    const { own, hasFallback } = getFieldState(form, field);

    return own === null
      ? []
      : [{ id: `remove-${field}`, label: hasFallback ? reset : remove, isDanger: true, onClick }];
  });
};

/** What the menus on the avatar and the banner have. In a server everything in them needs Nitro. */
export const usePictureItems = (form: ProfileForm) => {
  const { guildId } = form;
  const hasNitro = useNitroFeature('profileCustomization');

  if (guildId !== null && !hasNitro) {
    return { avatar: [], banner: [] };
  }

  const avatar: PictureMenuItem[] = [
    { id: 'change-avatar', label: intl.string(t.USER_SETTINGS_CHANGE_AVATAR), onClick: () => changeAvatar(form) },
    {
      id: 'change-decoration',
      label: intl.string(t.USER_SETTINGS_COLLECTIBLES_CHANGE_AVATAR_DECORATION),
      onClick: () => openDecorations(guildId),
    },
    ...getClearItems(form, [
      {
        field: 'avatar',
        remove: intl.string(t.USER_SETTINGS_REMOVE_AVATAR),
        reset: intl.string(t.USER_SETTINGS_RESET_AVATAR),
        onClick: () => removeAvatar(form),
      },
      {
        field: 'avatarDecoration',
        remove: intl.string(t.USER_SETTINGS_COLLECTIBLES_REMOVE_AVATAR_DECORATION),
        reset: intl.string(t.USER_SETTINGS_COLLECTIBLES_RESET_AVATAR_DECORATION),
      },
    ]),
  ];

  const bannerItems: PictureMenuItem[] = hasNitro
    ? [{ id: 'change-banner', label: intl.string(t.CHANGE_BANNER), onClick: () => changeBanner(form) }]
    : [];

  const bannerField: ClearItem[] = hasNitro
    ? [
        {
          field: 'banner',
          remove: intl.string(t.USER_SETTINGS_REMOVE_BANNER),
          reset: intl.string(t.USER_SETTINGS_RESET_BANNER),
        },
      ]
    : [];

  const banner: PictureMenuItem[] = [
    ...bannerItems,
    {
      id: 'change-effect',
      label: intl.string(t.USER_SETTINGS_COLLECTIBLES_CHANGE_PROFILE_EFFECT),
      onClick: () => openEffects(guildId),
    },
    {
      id: 'change-frame',
      label: intl.string(t.USER_SETTINGS_COLLECTIBLES_CHANGE_PROFILE_FRAME),
      onClick: () => openFrames(guildId),
    },
    ...getClearItems(form, [
      ...bannerField,
      {
        field: 'effect',
        remove: intl.string(t.USER_SETTINGS_COLLECTIBLES_REMOVE_PROFILE_EFFECT),
        reset: intl.string(t.USER_SETTINGS_COLLECTIBLES_RESET_PROFILE_EFFECT),
      },
      {
        field: 'frame',
        remove: intl.string(t.USER_SETTINGS_COLLECTIBLES_REMOVE_PROFILE_FRAME),
        reset: intl.string(t.USER_SETTINGS_COLLECTIBLES_RESET_PROFILE_FRAME),
      },
    ]),
  ];

  return { avatar, banner };
};

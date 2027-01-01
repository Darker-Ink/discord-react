import { intl, t } from '@discord/i18n';
import type { ProfileForm } from '@/features/settings/pages/profiles/hooks/useProfileForm';
import { changeAvatar, changeBanner, removeAvatar } from '@/features/settings/pages/profiles/lib/changeImages';
import { isEquipped } from '@/features/settings/pages/profiles/lib/isEquipped';
import { ChangeRemoveSection } from './ChangeRemoveSection';

interface ImageSectionProps {
  form: ProfileForm;
  isNitro?: boolean;
  isDisabled?: boolean;
}

export const AvatarSection = ({ form, ...sectionProps }: ImageSectionProps) => (
  <ChangeRemoveSection
    {...sectionProps}
    title={intl.string(t.USER_SETTINGS_AVATAR)}
    error={form.errors.avatar}
    changeText={intl.string(t.USER_SETTINGS_CHANGE_AVATAR)}
    onChange={() => void changeAvatar(form)}
    removeText={intl.string(form.guildId ? t.USER_SETTINGS_RESET_AVATAR : t.USER_SETTINGS_REMOVE_AVATAR)}
    onRemove={isEquipped(form, 'avatar') ? () => removeAvatar(form) : undefined}
  />
);

export const BannerSection = ({ form, ...sectionProps }: ImageSectionProps) => (
  <ChangeRemoveSection
    {...sectionProps}
    isNitro
    title={intl.string(t.USER_SETTINGS_PROFILE_BANNER)}
    error={form.errors.banner}
    changeText={intl.string(t.CHANGE_BANNER)}
    onChange={() => changeBanner(form)}
    removeText={intl.string(form.guildId ? t.USER_SETTINGS_RESET_BANNER : t.USER_SETTINGS_REMOVE_BANNER)}
    onRemove={isEquipped(form, 'banner') ? () => form.change({ banner: null }) : undefined}
  />
);

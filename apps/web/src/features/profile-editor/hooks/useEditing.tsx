import { intl, t } from '@discord/i18n';
import type { UserProfileModalEditing } from 'discord-mana';
import { BioSection } from '@/features/profile-editor/components/card/BioSection';
import { EditableNames } from '@/features/profile-editor/components/card/EditableNames';
import { PictureMenu } from '@/features/profile-editor/components/card/PictureMenu';
import { StylesPanel } from '@/features/profile-editor/components/panel/StylesPanel';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { openAddConnection } from '@/features/settings/pages/connected-apps/lib/addConnection';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import { usePictureItems } from './usePictureItems';

interface EditingOptions {
  form: ProfileForm;
  selectedId: string | null;
  originGuildId: string | null;
  isLoading: boolean;
  hasFailed: boolean;
  onSelect: (guildId: string | null) => void;
}

/** What makes the user's full profile an editor. */
export const useEditing = ({ form, ...panel }: EditingOptions): UserProfileModalEditing => {
  const pictures = usePictureItems(form);
  const isHidden = useStreamerMode('hidesPersonalInfo');
  const canEdit = !panel.hasFailed && !isHidden;

  return {
    renderPanel: (props) => <StylesPanel {...props} {...panel} form={form} />,

    renderBanner: (banner) => (
      <PictureMenu
        shape="banner"
        label={intl.string(t.USER_PROFILE_EDITING_BANNER_EDIT_BUTTON_A11Y_LABEL)}
        items={canEdit ? pictures.banner : []}
      >
        {banner}
      </PictureMenu>
    ),

    renderAvatar: (avatar) => (
      <PictureMenu
        shape="avatar"
        label={intl.string(t.USER_PROFILE_EDITING_AVATAR_AND_DECORATION_EDIT_BUTTON_A11Y_LABEL)}
        items={canEdit ? pictures.avatar : []}
      >
        {avatar}
      </PictureMenu>
    ),

    renderNames: canEdit ? (badges) => <EditableNames form={form} badges={badges} /> : undefined,
    bio: canEdit ? <BioSection form={form} /> : undefined,
    onAddConnection: canEdit ? openAddConnection : undefined,
  };
};

import { profiles } from '@discord-react/settings';
import {
  MessageMarkdownRendererContext,
  UserProfileModal,
  renderMessageMarkdown,
  type ModalRenderProps,
  type UserProfileModalProps,
} from 'discord-mana';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';

interface ProfileModalProps extends Omit<UserProfileModalProps, keyof ModalRenderProps>, ModalRenderProps {}

/** The full profile, without what's turned off in the settings. */
export const ProfileModal = ({ user, ...props }: ProfileModalProps) => {
  const visibleUser = useVisibleUser(user);
  const profileEffects = profiles.use('profileEffects');

  return (
    <MessageMarkdownRendererContext value={renderMessageMarkdown}>
      <UserProfileModal
        {...props}
        user={visibleUser}
        avatarDecoration={visibleUser.avatar_decoration_data ? props.avatarDecoration : null}
        profileEffect={profileEffects ? props.profileEffect : null}
      />
    </MessageMarkdownRendererContext>
  );
};

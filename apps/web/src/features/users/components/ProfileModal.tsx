import { useMemo } from 'react';
import { profiles } from '@discord/settings';
import {
  MessageMarkdownRendererContext,
  UserProfileActionsContext,
  UserProfileModal,
  renderMessageMarkdown,
  useUserProfileActions,
  type ModalRenderProps,
  type UserProfileModalProps,
} from 'discord-mana';
import { useProfileActions, type InvitableGuild } from '@/features/users/hooks/useProfileActions';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';

export interface ProfileModalProps extends Omit<UserProfileModalProps, keyof ModalRenderProps>, ModalRenderProps {
  invitableGuilds?: InvitableGuild[];
}

/** The full profile, without what's turned off in the settings. */
export const ProfileModal = ({ user, invitableGuilds, ...props }: ProfileModalProps) => {
  const visibleUser = useVisibleUser(user);
  const profileEffects = profiles.use('profileEffects');
  const inherited = useUserProfileActions();
  const own = useProfileActions(invitableGuilds);
  const actions = useMemo(() => ({ ...own, ...inherited }), [inherited, own]);

  return (
    <MessageMarkdownRendererContext value={renderMessageMarkdown}>
      <UserProfileActionsContext value={actions}>
        <UserProfileModal
          {...props}
          user={visibleUser}
          avatarDecoration={visibleUser.avatar_decoration_data ? props.avatarDecoration : null}
          profileEffect={profileEffects ? props.profileEffect : null}
        />
      </UserProfileActionsContext>
    </MessageMarkdownRendererContext>
  );
};

import { UserPopoutContainer, type UserPopoutContainerProps } from 'discord-mana';
import { preloadProfile } from '@/features/user-profile/lib/preloadProfile';
import { ProfilePopout } from './ProfilePopout';

export type ProfilePopoutContainerProps = Omit<
  UserPopoutContainerProps,
  'renderPopout' | 'preload' | 'loadingComponent'
>;

/** Something that opens someone's profile popout. All the props that it gives its child have to end up on an element. */
export const ProfilePopoutContainer = ({
  user,
  guildId = null,
  channelId = null,
  ...props
}: ProfilePopoutContainerProps) => (
  <UserPopoutContainer
    {...props}
    user={user}
    guildId={guildId}
    channelId={channelId}
    preload={() => preloadProfile(user, guildId)}
    renderPopout={({ closePopout }) => (
      <ProfilePopout user={user} guildId={guildId} channelId={channelId} closePopout={closePopout} />
    )}
  />
);

import { type Guild } from '@discord/core';
import clsx from 'clsx';
import {
  Spinner,
  useProfileAssets,
  UserProfileThemeContainer,
  useThemeContext,
  useUserProfileData,
  type APIProfileUser,
} from 'discord-mana';
import { useEffect } from 'react';
import { useCanOpenModView } from '@/features/mod-view/hooks/useCanOpenModView';
import { useMemberDetails } from '@/features/mod-view/hooks/useMemberDetails';
import { closeModView, useModView, type ModView } from '@/features/mod-view/lib/modViews';
import { useProfileData } from '@/features/user-profile';
import { useGuild, useMember, useUser } from '@/shared/hooks/useEntities';
import { MemberCard } from './MemberCard';
import styles from './ModViewPanel.module.css';
import { ModViewPages } from './ModViewPages';

interface LoadedPanelProps {
  guild: Guild;
  view: ModView;
  user: APIProfileUser;
  onReload: () => Promise<unknown>;
  onClose: () => void;
}

const AVATAR_SIZE = 48;

const LoadedPanel = ({ guild, view, user, onReload, onClose }: LoadedPanelProps) => {
  const member = useMember(guild.id, user.id);
  const { theme } = useThemeContext();
  const { displayProfile } = useUserProfileData(user, guild.id, useProfileData(user, guild.id));
  const avatarSrc = useProfileAssets().profileAvatarURL({ user, canAnimate: false, size: AVATAR_SIZE });

  return (
    <div className={styles.panel}>
      <UserProfileThemeContainer
        forceShowPremium
        userId={user.id}
        displayProfile={displayProfile}
        avatarSrc={avatarSrc}
        themeType={null}
        themeOverride={theme}
        className={styles.theme}
      >
        <div className={styles.content}>
          <MemberCard
            guild={guild}
            user={user as Parameters<typeof MemberCard>[0]['user']}
            member={member}
            onClose={onClose}
          />

          <ModViewPages guild={guild} view={view} onReload={onReload} onClose={onClose} />
        </div>
      </UserProfileThemeContainer>
    </div>
  );
};

const OpenPanel = ({ guild, view }: { guild: Guild; view: ModView }) => {
  const { isLoaded, load } = useMemberDetails(guild.id, view.userId);
  const canOpen = useCanOpenModView(guild.id);
  const user = useUser(view.userId);
  const isGone = !canOpen || (isLoaded && !user);

  useEffect(() => {
    if (isGone) {
      closeModView(guild.id);
    }
  }, [isGone, guild.id]);

  return user ? (
    <LoadedPanel
      guild={guild}
      view={view}
      user={user as APIProfileUser}
      onReload={load}
      onClose={() => closeModView(guild.id)}
    />
  ) : (
    <div className={clsx(styles.panel, styles.loading)}>
      <Spinner />
    </div>
  );
};

/** What moderators see of someone, next to the channels of a server. */
export const ModViewPanel = ({ guildId }: { guildId: string }) => {
  const guild = useGuild(guildId);
  const view = useModView(guildId);

  return guild && view && <OpenPanel key={view.userId} guild={guild} view={view} />;
};

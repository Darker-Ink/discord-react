import { isBlocked, RelationshipType, type User } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Button, Clickable, GuildIconSizes, StackedGuildIcons, Text, useUserProfileData } from 'discord-mana';
import { openFullProfile, ProfileContexts, useProfileData } from '@/features/user-profile';
import { addFriend, unblockUser, userModals } from '@/features/users';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './RecipientActions.module.css';

const MutualServers = ({ user }: { user: User }) => {
  const { mutualGuilds } = useUserProfileData(user, null, useProfileData(user, null));

  if (!mutualGuilds?.length) {
    return null;
  }

  return (
    <Clickable className={styles.servers} onClick={() => openFullProfile(user)}>
      <StackedGuildIcons
        maxGuilds={3}
        guilds={mutualGuilds}
        size={GuildIconSizes.SMALLER}
        hideOverflowCount
        disableGuildNameTooltip
      />

      <Text variant="body-sm/normal" color="none">
        {intl.format(t.USER_PROFILE_MUTUAL_GUILDS, { count: mutualGuilds.length })}
      </Text>
    </Clickable>
  );
};

/** What the user can do with the other person, at the start of a DM. */
export const RecipientActions = ({ user }: { user: User }) => {
  const { id } = user;
  const relationship = useClientStore('relationships', ({ relationships }) => relationships[id]?.type);
  const isRecipientBlocked = useClientStore('relationships', (state) => isBlocked(state, id));
  const isFriend = relationship === RelationshipType.Friend;

  return (
    <div className={styles.actions}>
      <ProfileContexts guildId={null}>
        <MutualServers user={user} />
      </ProfileContexts>

      {isFriend && (
        <Button
          size="sm"
          variant="secondary"
          text={intl.string(t.REMOVE_FRIEND)}
          onClick={() => void userModals.removeFriend.open({ user })}
        />
      )}

      {!relationship && !user.bot && (
        <Button size="sm" text={intl.string(t.ADD_FRIEND)} onClick={() => void addFriend(user)} />
      )}

      {isRecipientBlocked ? (
        <Button size="sm" variant="secondary" text={intl.string(t.UNBLOCK)} onClick={() => void unblockUser(user)} />
      ) : (
        <Button
          size="sm"
          variant="secondary"
          text={intl.string(t.BLOCK)}
          onClick={() => void userModals.block.open({ user })}
        />
      )}
    </div>
  );
};

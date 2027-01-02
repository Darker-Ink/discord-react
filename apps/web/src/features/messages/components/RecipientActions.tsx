import { type Channel, isBlocked, RelationshipType, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Button, Clickable, GuildIconSizes, StackedGuildIcons, Text, useUserProfileData } from 'discord-mana';
import { ReportSpamButton } from '@/features/message-requests/components/ReportSpamButton';
import { RequestStartActions } from '@/features/message-requests/components/RequestStartActions';
import { openFullProfile, ProfileContexts, useProfileData } from '@/features/user-profile';
import { acceptFriend, addFriend, blockUser, declineRequest, removeFriend, unblockUser } from '@/features/users';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getDisplayName } from '@/shared/lib/names';
import { AppActions } from './AppActions';
import styles from './RecipientActions.module.css';

interface MutualServersProps {
  user: User;

  /** Puts a dot between it and the buttons. */
  hasDivider: boolean;
}

const MutualServers = ({ user, hasDivider }: MutualServersProps) => {
  const { mutualGuilds } = useUserProfileData(user, null, useProfileData(user, null));

  if (!mutualGuilds?.length) {
    return (
      <Text variant="body-sm/normal" className={clsx(styles.noServers, hasDivider && styles.divider)}>
        {intl.string(t.NO_MUTUAL_GUILDS)}
      </Text>
    );
  }

  return (
    <Clickable className={clsx(styles.servers, hasDivider && styles.divider)} onClick={() => openFullProfile(user)}>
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

const BlockButton = ({ user }: { user: User }) => (
  <Button size="sm" variant="secondary" text={intl.string(t.BLOCK)} onClick={() => void blockUser(user)} />
);

interface ActionsProps {
  channel: Channel;
  user: User;
}

/** The answers to a friend request. */
const IncomingRequestActions = ({ channel, user }: ActionsProps) => (
  <div className={styles.request}>
    <Text variant="body-sm/normal">
      {intl.format(t.NOTIFICATION_CENTER_INCOMING_FRIEND_REQUEST, { username: getDisplayName(user) })}
    </Text>

    <div className={styles.actions}>
      <Button size="sm" text={intl.string(t.FRIEND_REQUEST_ACCEPT_V2)} onClick={() => void acceptFriend(user)} />

      <Button
        size="sm"
        variant="secondary"
        text={intl.string(t.FRIEND_REQUEST_IGNORE_V2)}
        onClick={() => void declineRequest(user.id)}
      />

      <BlockButton user={user} />
      <ReportSpamButton channel={channel} user={user} />
    </div>
  </div>
);

const RelationshipButton = ({ user, type }: { user: User; type: number | undefined }) => {
  if (type === RelationshipType.Friend) {
    return (
      <Button
        size="sm"
        variant="secondary"
        text={intl.string(t.REMOVE_FRIEND)}
        onClick={() => void removeFriend(user.id)}
      />
    );
  }

  if (type === RelationshipType.OutgoingRequest) {
    return <Button size="sm" text={intl.string(t.ADD_FRIEND_BUTTON_AFTER)} disabled />;
  }

  return type ? null : <Button size="sm" text={intl.string(t.ADD_FRIEND)} onClick={() => void addFriend(user)} />;
};

const StartActions = ({ channel, user }: ActionsProps) => {
  const { id } = user;
  const relationship = useClientStore('relationships', ({ relationships }) => relationships[id]?.type);
  const isRecipientBlocked = useClientStore('relationships', (state) => isBlocked(state, id));

  if (user.bot) {
    return <AppActions channel={channel} user={user} />;
  }

  if (relationship === RelationshipType.IncomingRequest) {
    return <IncomingRequestActions channel={channel} user={user} />;
  }

  return (
    <div className={styles.actions}>
      {isRecipientBlocked ? (
        <Button size="sm" variant="secondary" text={intl.string(t.UNBLOCK)} onClick={() => void unblockUser(user)} />
      ) : (
        <>
          <RelationshipButton user={user} type={relationship} />
          <BlockButton user={user} />
        </>
      )}

      {(!relationship || isRecipientBlocked) && <ReportSpamButton channel={channel} user={user} />}
    </div>
  );
};

/** What the user can do with the other person, at the start of a DM. */
export const RecipientActions = ({ channel, user }: ActionsProps) => {
  const isMessageRequest = channel.is_message_request || channel.is_spam;

  const hasFriendRequest = useClientStore('relationships', ({ relationships }) => {
    return !isMessageRequest && relationships[user.id]?.type === RelationshipType.IncomingRequest;
  });

  return (
    <div className={clsx(styles.start, hasFriendRequest && styles.stacked)}>
      <ProfileContexts user={user} guildId={null}>
        <MutualServers user={user} hasDivider={!hasFriendRequest} />
      </ProfileContexts>

      {isMessageRequest ? (
        <div className={styles.actions}>
          <RequestStartActions channel={channel} user={user} />
        </div>
      ) : (
        <StartActions channel={channel} user={user} />
      )}
    </div>
  );
};

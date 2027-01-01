import type { Invite } from '@discord/core';
import type { ReactNode } from 'react';
import { intl, t } from '@discord/i18n';
import { InviteTargetType } from 'discord-api-types/v10';
import { Avatar, GuildIcon, GuildIconSizes, Heading, Stack, Text } from 'discord-mana';
import { ServerBadge } from '@/features/guilds/components/ServerBadge';
import { getGroupIconURL } from '@/shared/lib/cdn';
import { getFullName, getPrivateChannelName } from '@/shared/lib/names';
import { InvitePicture } from './InvitePicture';
import { MemberCounts } from './MemberCounts';
import styles from './InviteSummary.module.css';

/** The line above the name. Servers don't say who the invite is from. */
const describeInvitation = ({ guild, inviter, ...invite }: Invite) => {
  const { target_type: type, target_user: streamer, target_application: app } = invite;

  if (!guild) {
    return intl.formatToPlainString(t.AUTH_MESSAGE_INVITED_BY, { username: getFullName(inviter) });
  }

  if (type === InviteTargetType.EmbeddedApplication && app) {
    return intl.string(t.AUTH_MESSAGE_INVITED_TO_PLAY);
  }

  if (type === InviteTargetType.Stream && streamer) {
    return intl.formatToPlainString(t.AUTH_MESSAGE_INVITED_TO_STREAM, { username: getFullName(streamer) });
  }

  return intl.string(t.INSTANT_INVITE_YOU_HAVE_BEEN_INVITED_TO_JOIN);
};

const GroupTitle = ({ group }: { group: NonNullable<Invite['channel']> }) => {
  const icon = getGroupIconURL(group, 32);

  return (
    <>
      {icon && <Avatar className={styles.groupIcon} src={icon} size="SIZE_32" aria-hidden />}
      {getPrivateChannelName({ name: group.name ?? '' }, group.recipients ?? [])}
    </>
  );
};

const InviteTitle = ({ invite: { guild, channel, target_application: app } }: { invite: Invite }) => (
  <Heading variant="heading-xl/semibold" color="text-strong" className={styles.title}>
    {guild && <ServerBadge className={styles.badge} features={guild.features} />}
    {app?.name ?? guild?.name ?? (channel && <GroupTitle group={channel} />)}
  </Heading>
);

interface InviteSummaryProps {
  invite: Invite;

  /** Why joining didn't work. */
  error: ReactNode;

  /** Shown under it. */
  children: ReactNode;
}

/** What an invite is for, with its picture and how many people are there. */
export const InviteSummary = ({ invite, error, children }: InviteSummaryProps) => {
  const { guild, target_application: app } = invite;

  return (
    <Stack gap={8} justify="center" align="center">
      <InvitePicture invite={invite} />

      <Text variant="body-md/normal" color="text-default">
        {error ? intl.string(t.INVITE_MODAL_ERROR_TITLE) : describeInvitation(invite)}
      </Text>

      {error ? (
        <Heading variant="heading-xl/semibold" color="text-strong">
          {error}
        </Heading>
      ) : (
        <InviteTitle invite={invite} />
      )}

      {guild && app && (
        <div>
          <Text variant="body-md/normal" color="text-default" className={styles.in}>
            {intl.string(t.EMBEDDED_ACTIVITIES_INVITE_IN)}
          </Text>

          <div className={styles.server}>
            <GuildIcon guild={guild} size={GuildIconSizes.SMALL} active />

            <Text tag="span" variant="body-lg/normal" color="text-strong">
              {guild.name}
            </Text>
          </div>
        </div>
      )}

      <Stack gap={24}>
        <div>
          {!app && <MemberCounts online={invite.approximate_presence_count} total={invite.approximate_member_count} />}
        </div>

        {children}
      </Stack>
    </Stack>
  );
};

import type { Invite } from '@discord/core';
import { Avatar, GuildIcon, GuildIconSizes, Mask, MaskIDs, UnknownGameIcon } from 'discord-mana';
import { getAvatarURL } from '@/shared/lib/avatars';
import { getImageURL } from '@/shared/lib/cdn';
import styles from './InvitePicture.module.css';

/** Twice as big as it's shown, for screens with more pixels. */
const PICTURE_SIZE = 160;

const SERVER_SIZE = 64;

/** The inviter isn't shown for groups with more people. */
const MAX_PEOPLE_WITH_INVITER = 100;

/** What an invite is for: an activity, a server, or a group of the one who sent it. */
export const InvitePicture = ({ invite }: { invite: Invite }) => {
  const { guild, inviter, target_application: app, approximate_member_count: memberCount = 0 } = invite;

  if (app) {
    return app.icon ? (
      <img className={styles.app} src={getImageURL(`app-icons/${app.id}`, app.icon, { size: PICTURE_SIZE })} alt="" />
    ) : (
      <UnknownGameIcon className={styles.app} size="custom" color="currentColor" />
    );
  }

  if (guild) {
    return (
      <Mask mask={MaskIDs.SQUIRCLE} width={SERVER_SIZE} height={SERVER_SIZE}>
        <GuildIcon guild={guild} size={GuildIconSizes.LARGER} active animate />
      </Mask>
    );
  }

  if (!inviter || memberCount > MAX_PEOPLE_WITH_INVITER) {
    return null;
  }

  return (
    <Avatar className={styles.inviter} src={getAvatarURL(inviter, null, { size: 80 })} size="SIZE_80" aria-hidden />
  );
};

import { Avatar, getDefaultAvatarURL } from 'discord-mana';
import type { Person } from '@/shared/lib/userNames';
import styles from './GroupAvatar.module.css';

const CDN = 'https://cdn.discordapp.com';

export interface GroupAvatarProps {
  group: { id: string; icon?: string | null };
  recipients: Person[];
}

/** A group DM's picture, 32 pixels wide. Without its own it's made of two people in it. */
export const GroupAvatar = ({ group, recipients }: GroupAvatarProps) => {
  const [back, front] = recipients;

  if (group.icon) {
    return <Avatar aria-hidden size="SIZE_32" src={`${CDN}/channel-icons/${group.id}/${group.icon}.webp?size=64`} />;
  }

  if (!front) {
    return (
      <Avatar aria-hidden size="SIZE_32" src={back ? getDefaultAvatarURL(back, 32) : `${CDN}/embed/avatars/0.png`} />
    );
  }

  return (
    <div className={styles.group} aria-hidden>
      <img className={styles.back} src={getDefaultAvatarURL(back, 32)} alt="" />
      <img className={styles.front} src={getDefaultAvatarURL(front, 32)} alt="" />
    </div>
  );
};

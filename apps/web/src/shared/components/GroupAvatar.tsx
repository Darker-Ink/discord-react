import type { Channel } from '@discord-react/core';
import { getDefaultAvatarURL, GroupIcon, Mask, type APIResolvedUser } from 'discord-mana';
import { useRecipients } from '@/shared/hooks/useRecipients';
import { getGroupIconURL } from '@/shared/lib/cdn';
import styles from './GroupAvatar.module.css';

const MASKS = {
  24: { both: Mask.Masks.DIAGONAL_FACEPILE_24, back: Mask.Masks.DIAGONAL_FACEPILE_BACK_24 },
  32: { both: Mask.Masks.DIAGONAL_FACEPILE_32, back: Mask.Masks.DIAGONAL_FACEPILE_BACK_32 },
};

type GroupAvatarSize = keyof typeof MASKS;

interface GroupPictureProps {
  group: { id: string; icon?: string | null };
  people: APIResolvedUser[];
  size?: GroupAvatarSize;
}

/** The icon of a group DM, or two of the people in it. */
export const GroupPicture = ({ group, people, size = 32 }: GroupPictureProps) => {
  // Each of the two people, who overlap in the middle.
  const personSize = size / 1.5;

  const [back, front] = people;
  const icon = getGroupIconURL(group, size * 2);

  if (icon) {
    return <img className={styles.icon} src={icon} alt="" width={size} height={size} />;
  }

  if (!back || !front) {
    return (
      <div className={styles.icon} style={{ width: size, height: size }}>
        <GroupIcon size="xs" color="currentColor" />
      </div>
    );
  }

  return (
    <Mask mask={MASKS[size].both} width={size} height={size} aria-hidden>
      <Mask mask={MASKS[size].back} width={size} height={size}>
        <img src={getDefaultAvatarURL(back, personSize)} alt="" width={personSize} height={personSize} />
      </Mask>

      <img
        className={styles.front}
        src={getDefaultAvatarURL(front, personSize)}
        alt=""
        width={personSize}
        height={personSize}
      />
    </Mask>
  );
};

interface GroupAvatarProps {
  channel: Channel;
  size?: GroupAvatarSize;
}

/** `GroupPicture` with the people the client knows. */
export const GroupAvatar = ({ channel, size }: GroupAvatarProps) => {
  const people = useRecipients(channel).filter((user) => user !== undefined);

  return <GroupPicture group={channel} people={people} size={size} />;
};

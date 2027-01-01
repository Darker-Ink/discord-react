import { Avatar, getAvatarSize, Text, useProfileAssets, type APIResolvedUser } from 'discord-mana';
import { useMember, useUser } from '@/shared/hooks/useEntities';
import { getUserTag } from '@/shared/lib/names';
import styles from './AuthorCell.module.css';

interface AuthorCellProps {
  guildId: string;

  /** As it came with what they made. */
  user: APIResolvedUser;
}

/** Who uploaded something. */
export const AuthorCell = ({ guildId, user: { id }, user }: AuthorCellProps) => {
  const author = useUser(id) ?? user;
  const nick = useMember(guildId, id)?.nick;
  const assets = useProfileAssets();
  const tag = getUserTag(author);

  return (
    <div className={styles.author}>
      <Avatar
        src={assets.profileAvatarURL({ user: author, canAnimate: false, size: getAvatarSize('SIZE_20') })}
        size="SIZE_20"
        aria-label={tag}
      />

      <div className={styles.names}>
        <Text variant="body-sm/normal" className={styles.name}>
          {nick ?? tag}
        </Text>

        {nick && (
          <Text variant="body-xs/normal" color="text-muted" className={styles.tag}>
            {tag}
          </Text>
        )}
      </div>
    </div>
  );
};

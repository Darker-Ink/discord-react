import { intl, t } from '@discord-react/intl';
import { Text } from 'discord-mana';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './AnnouncementNote.module.css';

const ANNOUNCEMENT_CHANNELS_ARTICLE = '360032008192';

interface AnnouncementNoteProps {
  /** The first announcement channel makes the server's profile visible to everyone. */
  makesProfilePublic?: boolean;
}

export const AnnouncementNote = ({ makesProfilePublic }: AnnouncementNoteProps) => (
  <>
    <Text className={styles.note} variant="body-sm/normal">
      {intl.format(t.FORM_HELP_NEWS, { documentationLink: helpArticle(ANNOUNCEMENT_CHANNELS_ARTICLE) })}
    </Text>

    {makesProfilePublic && (
      <Text className={styles.note} variant="body-sm/normal">
        {intl.string(t.GUILD_PROFILE_ANNOUNCEMENT_CHANNEL_DISCLAIMER)}
      </Text>
    )}
  </>
);

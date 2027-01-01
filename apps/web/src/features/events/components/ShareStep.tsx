import { intl, t } from '@discord/i18n';
import { CalendarIcon, Clickable, Heading, Text, XSmallIcon } from 'discord-mana';
import { EVENT_INVITE_DAYS } from '@/features/events/lib/actions';
import { CopyField } from '@/shared/components/CopyField';
import { SparklingIcon } from './SparklingIcon';
import styles from './ShareStep.module.css';

interface ShareStepProps {
  inviteUrl: string;

  /** A server's own link doesn't expire. */
  expires: boolean;

  onClose: () => void;
}

/** The last step after creating an event, with a link to copy. */
export const ShareStep = ({ inviteUrl, expires, onClose }: ShareStepProps) => (
  <div className={styles.step}>
    <Clickable className={styles.close} aria-label={intl.string(t.CLOSE)} onClick={onClose}>
      <XSmallIcon size="md" color="currentColor" />
    </Clickable>

    <SparklingIcon>
      <CalendarIcon
        size="custom"
        width={30}
        height={30}
        color="currentColor"
        aria-label={intl.string(t.GUILD_EVENT_CALENDAR_ICON)}
      />
    </SparklingIcon>

    <Heading className={styles.title} variant="heading-xl/semibold" color="text-strong">
      {intl.string(t.GUILD_EVENT_CREATED_MODAL_HEADER)}
    </Heading>

    <Text className={styles.text} variant="body-md/normal">
      {intl.string(t.GUILD_EVENT_CREATED_MODAL_BODY)}
    </Text>

    <div className={styles.invite}>
      <CopyField value={inviteUrl} autoFocus={false} />

      {expires && (
        <Text className={styles.text} variant="body-xs/normal">
          {intl.formatToPlainString(t.INVITE_EXPIRES_DAYS_PLURAL, { numDays: EVENT_INVITE_DAYS })}
        </Text>
      )}
    </div>
  </div>
);

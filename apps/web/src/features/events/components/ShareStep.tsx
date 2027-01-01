import { intl, t } from '@discord-react/intl';
import { CalendarIcon, CloseButton, CopyInput, Heading, Text } from 'discord-mana';
import { EVENT_INVITE_DAYS } from '@/features/events/lib/actions';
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
    <div className={styles.close}>
      <CloseButton onClick={onClose} />
    </div>

    <div className={styles.icon}>
      <CalendarIcon
        size="custom"
        width={30}
        height={30}
        color="currentColor"
        aria-label={intl.string(t.GUILD_EVENT_CALENDAR_ICON)}
      />
    </div>

    <Heading className={styles.title} variant="heading-xl/semibold" color="text-strong">
      {intl.string(t.GUILD_EVENT_CREATED_MODAL_HEADER)}
    </Heading>

    <Text className={styles.text} variant="body-md/normal">
      {intl.string(t.GUILD_EVENT_CREATED_MODAL_BODY)}
    </Text>

    <div className={styles.invite}>
      <CopyInput value={inviteUrl} onCopy={(url) => void navigator.clipboard.writeText(url)} />

      {expires && (
        <Text className={styles.text} variant="body-xs/normal">
          {intl.formatToPlainString(t.INVITE_EXPIRES_DAYS_PLURAL, { numDays: EVENT_INVITE_DAYS })}
        </Text>
      )}
    </div>
  </div>
);

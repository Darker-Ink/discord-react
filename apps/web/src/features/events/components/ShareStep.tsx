import { CalendarIcon, CloseButton, CopyInput, Heading, Text } from 'discord-mana';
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
      <CalendarIcon size="custom" width={30} height={30} color="currentColor" aria-label="Calendar icon" />
    </div>

    <Heading className={styles.title} variant="heading-xl/semibold" color="text-strong">
      All set. Now share your event!
    </Heading>

    <Text className={styles.text} variant="body-md/normal">
      Copy the event link below to invite people to your event. This also acts as a server invite link.
    </Text>

    <div className={styles.invite}>
      <CopyInput value={inviteUrl} onCopy={(url) => void navigator.clipboard.writeText(url)} />

      {expires && (
        <Text className={styles.text} variant="body-xs/normal">
          Your invite link expires in 7 days.
        </Text>
      )}
    </div>
  </div>
);

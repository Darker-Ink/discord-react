import { intl, t } from '@discord-react/intl';
import { Button, FlexDirection, LegacyModalCloseButton, LegacyModalFooter, ModalContent, Text } from 'discord-mana';
import { openCurrentDownload } from '@/features/account/lib/downloads';
import artwork from '@/features/account/assets/email-sent.svg';
import styles from './ClaimAccountModal.module.css';

interface ConfirmationSentProps {
  email: string;
  onClose: () => void;
}

export const ConfirmationSent = ({ email, onClose }: ConfirmationSentProps) => (
  <div>
    <ModalContent className={styles.sent}>
      <LegacyModalCloseButton className={styles.close} onClick={onClose} />
      <img className={styles.sentArtwork} src={artwork} alt="" />

      <Text className={styles.sentTitle} variant="body-lg/semibold" color="text-strong">
        {intl.format(t.CLAIM_ACCOUNT_EMAIL_TO, { email })}
      </Text>

      <Text className={styles.sentHint} variant="body-md/normal" color="text-default">
        {intl.string(t.CLAIM_ACCOUNT_PROMOTE_APP_2021_04)}
      </Text>
    </ModalContent>

    <LegacyModalFooter direction={FlexDirection.VERTICAL}>
      <Button text={intl.string(t.CLAIM_ACCOUNT_GET_APP)} fullWidth onClick={openCurrentDownload} />
    </LegacyModalFooter>
  </div>
);

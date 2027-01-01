import { intl, t } from '@discord-react/intl';
import { isThemeLight, Text, useThemeContext } from 'discord-mana';
import darkPicture from '@/features/message-requests/assets/no-requests-dark.svg';
import lightPicture from '@/features/message-requests/assets/no-requests-light.svg';
import styles from './NoRequests.module.css';

export const NoRequests = ({ isSpam }: { isSpam: boolean }) => {
  const { theme } = useThemeContext();

  return (
    <div className={styles.empty}>
      <img src={isThemeLight(theme) ? lightPicture : darkPicture} alt="" width={415} height={200} />

      <Text className={styles.text} variant="body-md/normal" color="text-muted">
        {intl.string(isSpam ? t.MESSAGE_REQUESTS_SPAM_EMPTY_STATE_BODY : t.MESSAGE_REQUESTS_EMPTY_STATE_BODY)}
      </Text>
    </div>
  );
};

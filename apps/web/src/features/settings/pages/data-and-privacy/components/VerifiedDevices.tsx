import { intl, t } from '@discord/i18n';
import { voiceEncryption } from '@discord/settings';
import { Heading, Text } from 'discord-mana';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './VerifiedDevices.module.css';
import { VerifiedUser } from './VerifiedUser';

const ENCRYPTION_ARTICLE = '25968222946071';

/** Devices of others that the user compared codes with in a call. */
export const VerifiedDevices = () => (
  <div className={styles.container}>
    <div className={styles.header}>
      <Heading variant="body-md/medium" color="text-strong">
        {intl.string(t.E2EE_VERIFIED_DEVICES)}
      </Heading>

      <Text variant="body-sm/normal" color="text-default">
        {intl.format(t.E2EE_VERIFIED_DEVICES_DESCRIPTION_V2, { helpArticle: helpArticle(ENCRYPTION_ARTICLE) })}
      </Text>
    </div>

    {Object.entries(voiceEncryption.use('verifiedDevices')).map(([userId, keys]) => (
      <VerifiedUser key={userId} userId={userId} keys={keys} />
    ))}
  </div>
);

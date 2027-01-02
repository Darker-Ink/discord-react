import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor, getPlatformGlyphURL, Heading, Text } from 'discord-mana';
import { QrCode } from '@/shared/components/QrCode';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './XboxAppHint.module.css';

const XBOX_APP_URL = 'https://www.xbox.com/en-US/apps/xbox-app-for-mobile';

/** Voice on the console only works with it. */
export const XboxAppHint = () => (
  <div className={styles.hint}>
    <div className={styles.text}>
      <Heading className={styles.heading} variant="body-lg/semibold">
        <span className={styles.logo}>
          <img src={getPlatformGlyphURL('xbox') ?? undefined} alt="" />
        </span>

        {intl.string(t.GET_XBOX_APP)}
      </Heading>

      <Text tag="p" variant="body-md/normal" color="text-default">
        {intl.string(t.CONNECT_XBOX_SUCCESS_APP_BODY)}
      </Text>

      <Text variant="body-sm/medium" color="text-default">
        <Anchor href={helpArticle(HelpArticle.XboxConnection)}>{intl.string(t.LEARN_MORE)}</Anchor>
      </Text>
    </div>

    <div className={styles.code}>
      <QrCode value={XBOX_APP_URL} size={90} aria-label={intl.string(t.GET_XBOX_APP)} />
    </div>
  </div>
);

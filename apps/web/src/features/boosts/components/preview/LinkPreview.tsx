import { intl, t } from '@discord/i18n';
import { ClydeIcon, Text } from 'discord-mana';
import { useState } from 'react';
import { INVITE_HOST } from '@/features/boosts/lib/inviteHost';
import { VanityUrlField } from '@/features/boosts/components/VanityUrlField';
import styles from './LinkPreview.module.css';

/** An invite with a link of the server's own, to try one. */
export const LinkPreview = () => {
  const [code, setCode] = useState('');

  return (
    <div className={styles.preview}>
      <div className={styles.demo}>
        <div className={styles.card}>
          <div className={styles.avatar}>
            <ClydeIcon size="custom" width={24} height={24} />
          </div>

          <div className={styles.message}>
            <div className={styles.header}>
              <div className={styles.name} />
              <div className={styles.time} />
            </div>

            <div className={styles.link}>
              <Text className={styles.base} variant="body-sm/medium" color="text-muted">
                {INVITE_HOST}
              </Text>

              <Text className={styles.code} variant="body-sm/medium" color="text-link">
                {code}
              </Text>
            </div>

            <div className={styles.embed}>
              <div className={styles.embedTitle} />

              <div className={styles.embedContent}>
                <div className={styles.embedIcon} />

                <div className={styles.embedLines}>
                  <div className={styles.longLine} />
                  <div className={styles.shortLine} />
                </div>

                <div className={styles.embedButton} />
              </div>
            </div>
          </div>
        </div>

        <VanityUrlField autoFocus value={code} onChange={setCode} />
      </div>

      <Text className={styles.disclaimer} variant="body-xs/normal" color="text-muted">
        {intl.string(t.POWERUP_PREVIEW_MODAL_VANITY_URL_PERK_DISCLAIMER)}
      </Text>
    </div>
  );
};

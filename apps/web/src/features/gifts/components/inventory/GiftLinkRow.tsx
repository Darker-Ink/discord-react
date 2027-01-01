import { getGiftLink, HOUR, type GiftCode } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor } from 'discord-mana';
import { CopyField } from '@/shared/components/CopyField';
import { useNow } from '@/shared/hooks/useNow';
import { client } from '@/shared/lib/client';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import styles from './GiftLinkRow.module.css';

const revoke = async (code: string) => {
  try {
    await client.gifts.revokeLink(code);
  } catch {
    // The link stays in the list, as it still works.
  }
};

/** A link that gives one of the user's gifts to whoever opens it. */
export const GiftLinkRow = ({ link: { code, expires_at: end } }: { link: GiftCode }) => {
  const isHidden = useStreamerMode('hidesPersonalInfo');
  const now = useNow(HOUR);

  return (
    <div className={styles.row}>
      <CopyField value={getGiftLink(code)} hideMessage={isHidden ? intl.string(t.GIFT_INVENTORY_HIDDEN) : undefined} />

      <div className={styles.info}>
        {end && (
          <>
            {intl.format(t.GIFT_INVENTORY_EXPIRES_IN, { hours: Math.trunc((Date.parse(end) - now) / HOUR) })}
            {' \u2014\u00a0'}
          </>
        )}

        <Anchor onClick={() => void revoke(code)}>{intl.string(t.REVOKE)}</Anchor>
      </div>
    </div>
  );
};

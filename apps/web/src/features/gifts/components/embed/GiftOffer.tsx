import { getDisplayName, HOUR, isGiftClaimed, type GiftCode } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { canAcceptGift, getCopiesLeftText, getGiftText, getGiftTitle } from '@/features/gifts/lib/giftText';
import { openGift } from '@/features/gifts/lib/openGift';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useNow } from '@/shared/hooks/useNow';
import { GiftPicture } from './GiftPicture';
import { GiftTile } from './GiftTile';
import styles from './GiftOffer.module.css';

interface GiftOfferProps {
  gift: GiftCode;
  isOwn: boolean;
  channelId: string;
  message?: string;
}

const getButtonText = ({ redeemed, gift_style: style }: GiftCode) => {
  if (redeemed) {
    return t.GIFT_EMBED_BUTTON_CLAIMED;
  }

  return typeof style === 'number' ? t.SEASONAL_GIFTING_OPEN_GIFT : t.GIFT_EMBED_BUTTON_ACCEPT;
};

/** A gift that exists, whoever it's for. */
export const GiftOffer = ({ gift, isOwn, channelId, message }: GiftOfferProps) => {
  const user = useClientStore('currentUser', (state) => state.user);
  const now = useNow(HOUR);

  const view = { gift, isOwn, user, message };
  const isOver = gift.redeemed || isGiftClaimed(gift);

  return (
    <GiftTile
      title={getGiftTitle(view, getDisplayName(user ?? undefined))}
      text={getGiftText(view)}
      picture={<GiftPicture gift={gift} />}
    >
      <Button
        size="sm"
        text={intl.string(getButtonText(gift))}
        disabled={!canAcceptGift(view)}
        onClick={() => openGift(gift, { channelId, message })}
      />

      <div className={styles.info}>
        {gift.max_uses > 1 && <div>{getCopiesLeftText(gift)}</div>}

        {gift.expires_at && !isOver && (
          <div>
            {intl.format(t.GIFT_EMBED_EXPIRATION, { hours: Math.trunc((Date.parse(gift.expires_at) - now) / HOUR) })}
          </div>
        )}
      </div>
    </GiftTile>
  );
};

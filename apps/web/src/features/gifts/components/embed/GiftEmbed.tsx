import { isGiftExpired, type GiftCode } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { useGift } from '@/features/gifts/hooks/useGift';
import { openPromotion } from '@/features/gifts/lib/openGift';
import { openSettings } from '@/features/settings';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { GiftOffer } from './GiftOffer';
import { GiftPicture } from './GiftPicture';
import { GiftPlaceholder } from './GiftPlaceholder';
import { GiftTile } from './GiftTile';

export interface GiftEmbedProps {
  code: string;
  authorId: string | undefined;
  channelId: string;

  /** What the giver wrote, for gifts that were sent with a message. */
  message?: string;
}

const InvalidGift = ({ isOwn }: { isOwn: boolean }) => (
  <GiftTile
    title={intl.string(isOwn ? t.GIFT_EMBED_INVALID_TITLE_SELF : t.GIFT_EMBED_INVALID_TITLE_OTHER)}
    text={intl.string(isOwn ? t.GIFT_EMBED_INVALID_TAGLINE_SELF_GENERIC : t.GIFT_EMBED_INVALID_TAGLINE_OTHER_GENERIC)}
  >
    {isOwn ? (
      <Button size="sm" text={intl.string(t.GIFT_INVENTORY)} onClick={() => openSettings('gift_panel')} />
    ) : (
      <Button size="sm" text={intl.string(t.GIFT_EMBED_BUTTON_ACCEPT)} disabled />
    )}
  </GiftTile>
);

const Promotion = ({ gift }: { gift: GiftCode }) => (
  <GiftTile
    title={intl.string(t.GIFT_EMBED_TITLE_PROMOTION)}
    text={intl.string(t.GIFT_EMBED_TAGLINE_PROMOTION)}
    picture={<GiftPicture gift={gift} />}
  >
    <Button size="sm" text={intl.string(t.GIFT_EMBED_BUTTON_CLAIM)} onClick={() => openPromotion(gift.code)} />
  </GiftTile>
);

/** The card under a message with a gift link. */
export const GiftEmbed = ({ code, authorId, channelId, message }: GiftEmbedProps) => {
  const loadable = useGift(code);
  const userId = useClientStore('currentUser', ({ user }) => user?.id);

  const gift = loadable?.value;

  if (!gift || isGiftExpired(gift)) {
    return !gift && !loadable?.error ? <GiftPlaceholder /> : <InvalidGift isOwn={authorId === userId} />;
  }

  return gift.promotion ? (
    <Promotion gift={gift} />
  ) : (
    <GiftOffer gift={gift} isOwn={gift.user?.id === userId} channelId={channelId} message={message} />
  );
};

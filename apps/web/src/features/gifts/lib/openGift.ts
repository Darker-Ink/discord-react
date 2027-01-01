import { getGiftLink, needsPaymentSource, type GiftCode } from '@discord/core';
import { openDiscord } from '@/features/billing';
import { giftModals } from '@/features/gifts/modals';

interface GiftSource {
  channelId?: string;

  /** What the giver wrote. */
  message?: string;
}

/** Shows the gift to accept it. One that wants a way to pay first is only accepted on Discord's own page. */
export const openGift = (gift: GiftCode, { channelId, message }: GiftSource = {}) => {
  if (needsPaymentSource(gift)) {
    openDiscord(getGiftLink(gift.code));

    return;
  }

  giftModals.accept.open({ gift, channelId, message });
};

/** Offers of other companies are claimed on a page of their own. */
export const openPromotion = (code: string) => openDiscord(`https://discord.com/billing/promotions/${code}`);

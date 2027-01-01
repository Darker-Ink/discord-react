import { defineMessages } from '@discord/intl';

export const meta = { translationsPath: './gifts' };

export default defineMessages({
  APPLICATION_ENTITLEMENT_CODE_REDEMPTION_DESCRIPTION: 'That’s exciting! Enter it below.',
  APPLICATION_ENTITLEMENT_CODE_REDEMPTION_INVALID: 'Invalid code entered',
  APPLICATION_ENTITLEMENT_CODE_REDEMPTION_LABEL: 'Received a code for Nitro or a game?',
  APPLICATION_ENTITLEMENT_CODE_REDEMPTION_PROMOTION:
    'This looks like a promotion code. [Click here](promoLink) to redeem.',
  APPLICATION_ENTITLEMENT_CODE_REDEMPTION_REDEEM: 'Redeem',
  GIFT_CODE_AUTH_ACCEPT: 'Woo! Accept Gift',
  GIFT_CODE_PAYMENT_SOURCE_INVALID: 'Sorry, this payment source cannot be used for redemption',
  GIFT_CODE_SMITE_REJECT_HELP_TEXT: "Sorry, seems like something's gone wrong and you can't use that code.",
  GIFT_CONFIRMATION_BODY_CLAIMED:
    "You couldn't claim this gift because someone else beat you to the punch. That's jazz baby!",
  GIFT_CONFIRMATION_BODY_CONFIRM: 'Once you accept, {skuName} will be yours FOR-EV-ERRRRRR!',
  GIFT_CONFIRMATION_BODY_ERROR_INVOICE_OPEN:
    "Unfortunately, you're unable to accept this gift because your subscription has an open invoice.",
  GIFT_CONFIRMATION_BODY_ERROR_SUBSCRIPTION_MANAGED:
    'Unfortunately, since you have an active subscription through an external provider, you cannot accept Nitro gifts.',
  GIFT_CONFIRMATION_BODY_INVALID: "Bummer! You couldn't claim this gift because it has been revoked.",
  GIFT_CONFIRMATION_BODY_SELF_GIFT_NO_PAYMENT:
    "You can't accept this gift. You need to give this gift to someone else.",
  GIFT_CONFIRMATION_BODY_SUBSCRIPTION_MONTHLY_CONFIRM:
    'Once you accept you will have {skuName} for **{intervalCount, plural, one {# month} other {# months}}**.',
  GIFT_CONFIRMATION_BODY_SUBSCRIPTION_YEARLY_CONFIRM:
    'Once you accept you will have {skuName} for **{intervalCount, plural, one {# year} other {# years}}**.',
  GIFT_CONFIRMATION_BODY_SUCCESS: '{skuName} is now available in your library. Go forth and play!',
  GIFT_CONFIRMATION_BODY_SUCCESS_GENERIC: 'Go forth and enjoy your gift!',
  GIFT_CONFIRMATION_BODY_SUCCESS_PREMIUM_TIER_1_MONTHLY:
    'Thanks to another generous human, you now have access to enhanced chat perks for {intervalCount, plural, one {# month} other {# months}}.',
  GIFT_CONFIRMATION_BODY_SUCCESS_PREMIUM_TIER_1_YEARLY:
    'Thanks to another generous human, you now have access to enhanced chat perks for {intervalCount, plural, one {# year} other {# years}}.',
  GIFT_CONFIRMATION_BODY_SUCCESS_PREMIUM_TIER_2_MONTHLY:
    'Thanks to another generous human, you now have access to enhanced chat perks and Server Boosts for {intervalCount, plural, one {# month} other {# months}}.',
  GIFT_CONFIRMATION_BODY_SUCCESS_PREMIUM_TIER_2_YEARLY:
    'Thanks to another generous human, you now have access to enhanced chat perks and Server Boosts for {intervalCount, plural, one {# year} other {# years}}.',
  GIFT_CONFIRMATION_BODY_UNKNOWN_ERROR: 'Something funky happened and we failed to secure the bag...try again?',
  GIFT_CONFIRMATION_BUTTON_CONFIRM: 'Heck Yeah! Add to Library',
  GIFT_CONFIRMATION_BUTTON_CONFIRM_SUBSCRIPTION: 'I accept',
  GIFT_CONFIRMATION_BUTTON_FAIL: 'Oh ok.',
  GIFT_CONFIRMATION_BUTTON_SUBSCRIPTION_SUCCESS: 'Sweet!',
  GIFT_CONFIRMATION_HEADER_CONFIRM: 'Accept this gift?',
  GIFT_CONFIRMATION_HEADER_CONFIRM_NITRO: "You've been gifted {skuName}",
  GIFT_CONFIRMATION_HEADER_FAIL: '*Sad Trombone*',
  GIFT_CONFIRMATION_HEADER_SUCCESS: 'Noice!',
  GIFT_CONFIRMATION_HEADER_SUCCESS_NITRO: 'You got {skuName}!',
  GIFT_EMBED_BODY_CLAIMED_OTHER: 'Hmm, it seems someone already claimed this gift.',
  GIFT_EMBED_BODY_CLAIMED_SELF_SUBSCRIPTION: 'Looks like you already claimed this gift.',
  GIFT_EMBED_BODY_DEFAULT: '**{username}** has gifted you a game. Accept the gift to add it to your library.',
  GIFT_EMBED_BODY_GIVEAWAY:
    "**{username}** is giving away {totalCopies, number} copies of {skuName}. Claim your gift before they're gone!",
  GIFT_EMBED_BODY_NO_USER_DEFAULT: "You've been gifted a game. Accept the gift to add it to your library.",
  GIFT_EMBED_BODY_NO_USER_GIVEAWAY:
    "{totalCopies, number} copies of {skuName} are up for grabs! Claim your gift before they're gone!",
  GIFT_EMBED_BODY_REQUIRES_VERIFICATION: '[Verify your account](onClick) before claiming this gift.',
  GIFT_EMBED_BODY_SELF: "If you want to claim this gift for yourself, go right ahead. We won't judge :)",
  GIFT_EMBED_BODY_SELF_NOT_REDEEMABLE: 'Thanks for giving the gift of {skuName}.',
  GIFT_EMBED_BODY_SUBSCRIPTION_ALREADY_ACTIVE: 'This gift cannot be redeemed with an existing subscription.',
  GIFT_EMBED_BODY_SUBSCRIPTION_DEFAULT_MONTHS:
    '**{username}** has gifted you {skuName} for **{intervalCount, plural, one {# month} other {# months}}**!',
  GIFT_EMBED_BODY_SUBSCRIPTION_DEFAULT_YEARS:
    '**{username}** has gifted you {skuName} for **{intervalCount, plural, one {# year} other {# years}}**!',
  GIFT_EMBED_BODY_SUBSCRIPTION_GIVEAWAY:
    "**{username}** is giving away {maxUses, number} subscriptions to {skuName}. Claim your gift before they're gone! Wahoooo!!!",
  GIFT_EMBED_BODY_SUBSCRIPTION_MISMATCH:
    "Oops! You're unable to accept this gift because you're already subscribed to {planName}.",
  GIFT_EMBED_BODY_SUBSCRIPTION_NO_USER_DEFAULT_MONTHS:
    "You've been gifted {skuName} for **{intervalCount, plural, one {# month} other {# months}}**!",
  GIFT_EMBED_BODY_SUBSCRIPTION_NO_USER_DEFAULT_YEARS:
    "You've been gifted {skuName} for **{intervalCount, plural, one {# year} other {# years}}**!",
  GIFT_EMBED_BODY_SUBSCRIPTION_NO_USER_GIVEAWAY:
    "{maxUses, number} copies of {skuName} are up for grabs! Claim your gift before they're gone! Wahoooo!!!",
  GIFT_EMBED_BUTTON_ACCEPT: 'Accept',
  GIFT_EMBED_BUTTON_CLAIM: 'Claim',
  GIFT_EMBED_BUTTON_CLAIMED: 'Claimed',
  GIFT_EMBED_COPIES_LEFT: '{remaining, number} of {total, number} copies left',
  GIFT_EMBED_EXPIRATION: 'Expires in {hours, plural, one {# hour} other {# hours}}',
  GIFT_EMBED_INVALID_TAGLINE_OTHER_GENERIC:
    "This gift link is no longer active. Don't worry—if the item is still in the sender's inventory, the sender can create a new link to send again.",
  GIFT_EMBED_INVALID_TAGLINE_SELF_GENERIC:
    "This gift link is no longer active. Don't worry—if the item is still in your inventory, you can create a new link to send again.",
  GIFT_EMBED_INVALID_TITLE_OTHER: 'You received a gift, but...',
  GIFT_EMBED_INVALID_TITLE_SELF: 'You sent a gift, but...',
  GIFT_EMBED_SUBSCRIPTIONS_LEFT: '{remaining, number} of {total, number} subscriptions left',
  GIFT_EMBED_TAGLINE_PROMOTION: 'This gift link is a promotion code. Click the button below to claim it.',
  GIFT_EMBED_TITLE: 'A wild gift appears!',
  GIFT_EMBED_TITLE_PROMOTION: 'You got a promotion code!',
  GIFT_EMBED_TITLE_SELF: 'You sent a gift!',
  GIFT_EMBED_TITLE_SUBSCRIPTION: "You've been gifted a subscription!",
  GIFT_EMBED_TITLE_SUBSCRIPTION_SELF: 'You gifted a subscription!',
  GIFT_ERROR_OWNED: "You couldn't claim this gift because you already have it.",
  GIFT_INVENTORY_COPIES: '{copies, plural, one {# copy} other {# copies}}',
  GIFT_INVENTORY_EXPIRES_IN: 'Link expires in {hours, plural, one {# hour} other {# hours}}',
  GIFT_INVENTORY_GENERATE_HELP: 'You have more gifts! Make another link?',
  GIFT_INVENTORY_GENERATE_LINK: 'Generate Link',
  GIFT_INVENTORY_HIDDEN: 'Gift code hidden. Use copy button.',
  GIFT_INVENTORY_NO_GIFTS: 'There are no gifts.',
  GIFT_INVENTORY_NO_GIFTS_SUBTEXT: 'Feeling generous? Give someone the gift of [Nitro](onClick) and make their day!',
  GIFT_INVENTORY_PURCHASED_GIFTS: 'Gifts I Purchased',
  GIFT_INVENTORY_REDEEM_CODES: 'Redeem Codes',
  GIFT_INVENTORY_SUBSCRIPTION_MONTHS: '{skuName} ({intervalCount, plural, one {# month} other {# months}})',
  GIFT_INVENTORY_SUBSCRIPTION_YEARS: '{skuName} ({intervalCount, plural, one {# year} other {# years}})',
  GIFT_OPEN_PROMPT: 'Open gift',
  GIFT_RECIPIENT_INFO: 'To: {recipientDisplayName}',
  GIFT_RECIPIENT_NOTIFICATION: '{recipientDisplayName}, you have a gift!',
  GIFT_SENDER_INFO: 'From: {sender}',
  GIFT_SUBSCRIPTION_INFO: '{sender} has gifted you Nitro for 1 {timeInterval}!',
  GIFT_SUBSCRIPTION_INFO_MULTI_MONTH:
    '{sender} has gifted you Nitro for {intervalCount, plural, one {# month} other {# months}}!',
  PREMIUM_SUBSCRIPTION_INTERVAL_MONTH: 'month',
  PREMIUM_SUBSCRIPTION_INTERVAL_YEAR: 'year',
  PREMIUM_TIER_2: 'Nitro',
  REVOKE: 'Revoke',
  SEASONAL_GIFTING_OPEN_GIFT: 'Open Gift',
});

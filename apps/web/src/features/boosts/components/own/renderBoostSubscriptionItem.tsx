import { DiscordURL, NitroType, type BoostSlot } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MenuItem } from 'discord-mana';
import { openDiscord } from '@/features/billing';
import { client } from '@/shared/lib/client';

/** How many boosts come with Nitro and can't be canceled on their own. */
const INCLUDED = 2;

const canCancel = () => {
  const { boosts, currentUser } = client.stores;
  const active = boosts.getState().slots.value?.filter(({ canceled }) => !canceled) ?? [];
  const included = currentUser.getState().user?.premium_type === NitroType.Nitro ? INCLUDED : 0;

  return active.length > included;
};

/** A menu item to stop paying for a boost, or to go on with it. Both only open Discord's own page. */
export const renderBoostSubscriptionItem = ({ canceled }: BoostSlot) => {
  const open = () => openDiscord(DiscordURL.Boosts);

  if (canceled) {
    return (
      <MenuItem id="uncancel" label={intl.string(t.PREMIUM_GUILD_SUBSCRIPTION_SLOT_UNCANCEL_BUTTON)} action={open} />
    );
  }

  const isDisabled = !canCancel();

  return (
    <MenuItem
      id="cancel"
      color="danger"
      label={intl.string(t.PREMIUM_GUILD_SUBSCRIPTION_SLOT_CANCEL_BUTTON)}
      subtext={isDisabled ? intl.string(t.PREMIUM_GUILD_SUBSCRIPTION_CANCEL_BUTTON_DISABLED_TOOLTIP) : undefined}
      disabled={isDisabled}
      action={open}
    />
  );
};

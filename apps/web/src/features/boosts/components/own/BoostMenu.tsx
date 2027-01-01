import { isBoostOnCooldown, type BoostSlot } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, Menu, MenuItem, MoreHorizontalIcon, Popout, tokens } from 'discord-mana';
import { useRef } from 'react';
import { boostModals } from '@/features/boosts/modals';
import { renderBoostSubscriptionItem } from './renderBoostSubscriptionItem';

/** What can be done with a boost that's in a server. Its subscription is only managed on Discord's own page. */
export const BoostMenu = ({ slot }: { slot: BoostSlot }) => {
  const ref = useRef<HTMLDivElement>(null);
  const isOnCooldown = isBoostOnCooldown(slot);

  return (
    <Popout
      targetElementRef={ref}
      position="right"
      align="center"
      renderPopout={({ closePopout }) => (
        <Menu
          navId="subscription-context"
          variant="fixed"
          aria-label={intl.string(t.GENERIC_ACTIONS_MENU_LABEL)}
          onSelect={closePopout}
          onClose={closePopout}
        >
          <MenuItem
            id="apply"
            label={intl.string(t.PREMIUM_GUILD_SUBSCRIPTION_TRANSFER_BUTTON)}
            subtext={
              isOnCooldown ? intl.string(t.PREMIUM_GUILD_SUBSCRIPTION_TRANSFER_BUTTON_DISABLED_TOOLTIP) : undefined
            }
            disabled={isOnCooldown}
            action={() => void boostModals.applyBoosts.open({ slots: [slot] })}
          />

          {renderBoostSubscriptionItem(slot)}
        </Menu>
      )}
    >
      {(props) => (
        <Clickable {...props} innerRef={ref} aria-label={intl.string(t.MORE_OPTIONS)}>
          <MoreHorizontalIcon size="xs" color={tokens.colors.INTERACTIVE_TEXT_DEFAULT} />
        </Clickable>
      )}
    </Popout>
  );
};

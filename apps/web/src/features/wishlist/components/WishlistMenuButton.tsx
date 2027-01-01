import { WishlistVisibility } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  IconButton,
  LinkExternalSmallIcon,
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  MenuItem,
  MenuSeparator,
  MoreHorizontalIcon,
  Popout,
  Tooltip,
} from 'discord-mana';
import { useRef } from 'react';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';

const ARTICLE = '4403147417623#h_01K6DY1CJBBQHBFPETCDTJH';

interface WishlistMenuButtonProps {
  isPublic: boolean;
  onError: () => void;
}

/** Who can see the user's wishlist. */
export const WishlistMenuButton = ({ isPublic, onError }: WishlistMenuButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);

  const toggle = () => {
    const visibility = isPublic ? WishlistVisibility.Private : WishlistVisibility.Public;

    client.wishlists.setVisibility(visibility).catch(onError);
  };

  return (
    <div ref={ref}>
      <Popout
        targetElementRef={ref}
        position="bottom"
        renderPopout={({ closePopout }) => (
          <Menu navId="wishlist-menu" aria-label={intl.string(t.WISHLIST_ACTIONS_MENU_LABEL)} onClose={closePopout}>
            <MenuGroup>
              <MenuCheckboxItem
                id="public"
                label={intl.string(t.WISHLIST_PUBLIC_WISHLIST)}
                subtext={intl.string(t.WISHLIST_PUBLIC_WISHLIST_DESCRIPTION)}
                checked={isPublic}
                action={toggle}
              />

              <MenuSeparator />

              <MenuItem
                id="learn-more"
                label={intl.string(t.LEARN_MORE)}
                icon={LinkExternalSmallIcon}
                action={() => window.open(helpArticle(ARTICLE), '_blank', 'noopener,noreferrer')}
              />
            </MenuGroup>
          </Menu>
        )}
      >
        {(triggerProps) => (
          <Tooltip text={intl.string(t.MORE)} ariaHidden>
            <IconButton
              {...triggerProps}
              icon={MoreHorizontalIcon}
              variant="secondary"
              size="sm"
              aria-label={intl.string(t.MORE)}
            />
          </Tooltip>
        )}
      </Popout>
    </div>
  );
};

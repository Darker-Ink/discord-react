import { BadgeId, isFixedBadge, moveBadge, setBadgeHidden, type Badge } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  ArrowLargeLeftIcon,
  ArrowLargeRightIcon,
  CircleInformationIcon,
  EyeIcon,
  EyeSlashIcon,
  Menu,
  MenuGroup,
  MenuItem,
} from 'discord-mana';
import { openBadgeDirectory } from '@/features/badges/lib/openBadgeDirectory';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { client } from '@/shared/lib/client';

/** They always show. */
const VISIBLE_BADGES: BadgeId[] = [BadgeId.Staff, BadgeId.Nitro];

interface BadgeMenuProps {
  badge: Badge;
  order?: { index: number; count: number };
  onClose: () => void;
  onClosePopout: () => void;
}

const getHint = ({ badge_id: id }: Badge) => {
  if (!VISIBLE_BADGES.includes(id)) {
    return undefined;
  }

  return intl.string(
    isFixedBadge(id) ? t.BADGE_MANAGEMENT_BADGE_ALWAYS_VISIBLE_AND_PINNED : t.BADGE_MANAGEMENT_BADGE_ALWAYS_VISIBLE,
  );
};

export const BadgeMenu = ({ badge, order, onClose, onClosePopout }: BadgeMenuProps) => {
  const { badge_id: id, hidden: isHidden = false } = badge;
  const canReorder = useNitroFeature('profileCustomization');
  const last = (order?.count ?? 0) - 1;

  const moveTo = (to: number) => client.badges.edit((draft) => moveBadge(draft, order?.index ?? 0, to));
  const setHidden = (hidden: boolean) => client.badges.edit((draft) => setBadgeHidden(draft, id, hidden));

  const viewDetails = () => {
    onClosePopout();
    openBadgeDirectory({ badgeId: id });
  };

  return (
    <Menu
      navId="badge-menu"
      aria-label={intl.string(t.BADGE_CUSTOMIZATION_VIEW_BADGE_DETAILS)}
      onClose={onClose}
      onSelect={undefined}
    >
      <MenuGroup label={badge.name}>
        <MenuItem
          id="details"
          label={intl.string(t.BADGE_CUSTOMIZATION_VIEW_BADGE_DETAILS)}
          subtext={getHint(badge)}
          leadingAccessory={{ type: 'icon', icon: CircleInformationIcon }}
          action={viewDetails}
        />

        {canReorder && order && order.index > 0 && (
          <MenuItem
            id="front"
            label={intl.string(t.BADGE_CUSTOMIZATION_MOVE_TO_FRONT)}
            leadingAccessory={{ type: 'icon', icon: ArrowLargeLeftIcon }}
            action={() => moveTo(0)}
          />
        )}

        {canReorder && order && order.index < last && (
          <MenuItem
            id="back"
            label={intl.string(t.BADGE_CUSTOMIZATION_MOVE_TO_BACK)}
            leadingAccessory={{ type: 'icon', icon: ArrowLargeRightIcon }}
            action={() => moveTo(last)}
          />
        )}

        {isHidden && (
          <MenuItem
            id="unhide"
            label={intl.string(t.BADGE_CUSTOMIZATION_UNHIDE_BADGE)}
            leadingAccessory={{ type: 'icon', icon: EyeIcon }}
            action={() => setHidden(false)}
          />
        )}

        {!isHidden && !VISIBLE_BADGES.includes(id) && (
          <MenuItem
            id="hide"
            label={intl.string(t.BADGE_CUSTOMIZATION_HIDE_BADGE)}
            leadingAccessory={{ type: 'icon', icon: EyeSlashIcon }}
            action={() => setHidden(true)}
          />
        )}
      </MenuGroup>
    </Menu>
  );
};

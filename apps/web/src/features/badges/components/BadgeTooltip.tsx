import { BadgeId, findProfile, getBadgeDate, getBadgeId } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BadgeMiniTooltip, useProfileAssets, type UserProfileBadgeTooltipProps } from 'discord-mana';
import { useBadges } from '@/features/badges/hooks/useBadges';
import { useCanAnimate } from '@/features/badges/hooks/useCanAnimate';
import { getBadgeArt, getBadgeStat, getBadgeTitle, isNitroBadge } from '@/features/badges/lib/badgeText';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The card over a badge on a profile: its level, and since when they have it. */
export const BadgeTooltip = ({ badge: profileBadge, userId, children, shouldShow }: UserProfileBadgeTooltipProps) => {
  const assets = useProfileAssets();
  const canAnimate = useCanAnimate();
  const badgeId = getBadgeId(profileBadge.id);
  const badge = useBadges(userId).badges.find(({ badge_id: id }) => id === badgeId);
  const legacyUsername = useClientStore('profiles', (state) => findProfile(state, userId)?.legacy_username);

  if (!badge) {
    return (
      <BadgeMiniTooltip
        title={profileBadge.description}
        body={badgeId === BadgeId.LegacyUsername ? (legacyUsername as string) : undefined}
        badgeImage={assets.badgeIconURL(profileBadge)}
        badgeName={profileBadge.description}
        shouldShow={shouldShow}
      >
        {children}
      </BadgeMiniTooltip>
    );
  }

  const { eyebrow, title, fullName } = getBadgeTitle(badge);
  const art = getBadgeArt(badge, undefined, canAnimate);
  const stat = getBadgeStat(badge);
  const date = getBadgeDate(badge);
  const unlocked = date && intl.formatToPlainString(t.BADGE_DIRECTORY_UNLOCKED_ON, { date: new Date(date) });
  const isLegacyUsername = badgeId === BadgeId.LegacyUsername;

  const details = isLegacyUsername
    ? (legacyUsername as string | undefined)
    : (stat?.label ?? badge.info_label ?? unlocked ?? undefined);

  return (
    <BadgeMiniTooltip
      eyebrow={stat ? badge.name : eyebrow}
      title={stat?.value ?? title}
      body={details}
      screenReaderBody={stat ? (badge.info_label ?? `${stat.value} ${stat.label}`) : undefined}
      badgeImage={art.url ?? assets.badgeIconURL(profileBadge)}
      badgeName={fullName}
      isNitro={isNitroBadge(badge)}
      isAnimated={art.isAnimated}
      shouldShow={shouldShow}
    >
      {children}
    </BadgeMiniTooltip>
  );
};

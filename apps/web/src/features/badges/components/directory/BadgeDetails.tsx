import {
  BadgeId,
  BadgeRarity,
  getNextTier,
  getShownTier,
  isFixedBadge,
  PERSONALIZATION_CONSENT,
  type Badge,
  type User,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  Badge as Tag,
  Button,
  CloseButton,
  Divider,
  Heading,
  HeadingLevel,
  InlineNotice,
  ScrollerNone,
  Text,
} from 'discord-mana';
import { useState } from 'react';
import { useCanAnimate } from '@/features/badges/hooks/useCanAnimate';
import {
  getBadgeArt,
  getBadgeDescription,
  getBadgeStatus,
  getBadgeTitle,
  getRandomNoDate,
  isActivityBadge,
  isLegacyBadge,
  isLockedByNitro,
  isNitroBadge,
} from '@/features/badges/lib/badgeText';
import { RARITIES } from '@/features/badges/lib/rarities';
import { BADGE_PANEL_ID, getBadgeTabId } from '@/features/badges/lib/tabIds';
import { openSettings } from '@/features/settings';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { BadgeProgress } from './BadgeProgress';
import { BadgeTiers } from './BadgeTiers';
import styles from './BadgeDetails.module.css';

const STAFF_LINK = 'https://discord.com/careers';
const PRIVACY_PAGE = 'data_and_privacy_panel';

interface BadgeDetailsProps {
  badge: Badge;

  /** The same one of the user, to show how far they are. */
  ownBadge: Badge | undefined;

  /** Who has it. The user when it's missing. */
  owner?: User;

  onClose: () => void;
  onShowOwn: () => void;
}

/** The right side: one badge with its levels, and how to get it. */
export const BadgeDetails = ({ badge, ownBadge, owner, onClose, onShowOwn }: BadgeDetailsProps) => {
  const viewer = useCurrentUser();
  const canAnimate = useCanAnimate();
  const [noDate] = useState(getRandomNoDate);
  const hasConsent = useClientStore('account', ({ consents }) => consents[PERSONALIZATION_CONSENT]?.consented === true);

  const id = badge.badge_id;
  const tier = badge.tiers.length > 0 ? getShownTier(badge) : undefined;
  const isNitro = isNitroBadge(badge);
  const isOwn = !owner;
  const isStaff = isFixedBadge(id);

  const { eyebrow, title } = getBadgeTitle(badge, tier);
  const art = getBadgeArt(badge, tier, canAnimate);
  const rarity = tier?.rarity ?? badge.rarity;
  const rarityTag = badge.owned && rarity && rarity !== BadgeRarity.Common ? RARITIES[rarity] : undefined;

  const counted = ownBadge ?? badge;
  const isUncounted = isOwn && isActivityBadge(badge) && !hasConsent;
  const hasProgress = isOwn && counted.owned && getNextTier(counted) !== undefined && !isUncounted;
  const hasTiers = badge.tiers.length > 0;
  const description = id === BadgeId.OrbVoid ? '' : getBadgeDescription(badge, ownBadge);
  const hasCard = hasProgress || description !== '' || hasTiers;

  const isGone = !isOwn && !isStaff && id !== BadgeId.OrbVoid && !badge.is_earnable && !ownBadge?.owned;

  const goneNotice = isGone && (
    <InlineNotice
      type="info"
      role="none"
      message={intl.format(t.BADGE_DIRECTORY_LEGACY_UNAVAILABLE_BODY, { onViewBadges: onShowOwn })}
    />
  );

  return (
    <HeadingLevel forceLevel={2}>
      <div id={BADGE_PANEL_ID} role="tabpanel" aria-labelledby={getBadgeTabId(badge)} className={styles.panel}>
        <div className={styles.close}>
          <CloseButton size="sm" onClick={onClose} />
        </div>

        <ScrollerNone key={id} className={styles.scroller}>
          <div className={styles.header} />

          {art.url && (
            <img
              src={art.url}
              alt=""
              aria-hidden
              draggable={false}
              className={clsx(styles.art, art.isAnimated && isNitro && styles.nitroArt)}
            />
          )}

          <div className={styles.info}>
            <div className={styles.identity}>
              <Heading
                variant={isNitro ? 'nitro-sm' : 'display-sm'}
                color="text-strong"
                className={clsx(styles.title, isNitro && styles.nitroTitle)}
              >
                {eyebrow && (
                  <Text tag="span" variant="body-sm/medium" color="text-subtle" className={styles.eyebrow}>
                    {eyebrow}
                  </Text>
                )}

                <span className={styles.name}>{title}</span>
              </Heading>

              <div className={styles.facts}>
                {badge.info_label && (
                  <Text tag="span" variant="body-xs/medium" color="text-subtle" className={styles.fact}>
                    {badge.info_label}
                  </Text>
                )}

                <Text tag="span" variant="body-xs/medium" color="text-subtle" className={styles.fact}>
                  {getBadgeStatus(badge, intl.string(noDate))}
                </Text>

                {rarityTag && (
                  <span className={styles.fact}>
                    <Tag
                      type={{ text: intl.string(rarityTag.label) }}
                      variant={rarityTag.variant}
                      icon={rarityTag.icon}
                    />
                  </span>
                )}
              </div>
            </div>

            <div className={styles.details}>
              {isUncounted && (
                <InlineNotice
                  type="info"
                  role="none"
                  message={intl.format(t.BADGE_DIRECTORY_GAME_BADGE_PERSONALIZATION_NOTICE, {
                    onGoToSettings: () => openSettings(PRIVACY_PAGE),
                  })}
                />
              )}

              {hasCard && (
                <div className={styles.card}>
                  {hasProgress && (
                    <>
                      <BadgeProgress badge={counted} />
                      <Divider />
                    </>
                  )}

                  {description !== '' && (
                    <div className={clsx(styles.description, !hasTiers && styles.stacked)}>
                      <div className={styles.descriptionText}>
                        {isLegacyBadge(badge) && !isStaff && (
                          <Text variant="body-xs/medium" color="text-subtle">
                            {intl.string(t.BADGE_DIRECTORY_LEGACY_LABEL)}
                          </Text>
                        )}

                        <Text variant="body-sm/medium" color="text-default">
                          {description}
                        </Text>
                      </div>

                      {isStaff && (
                        <Button
                          variant={ownBadge?.owned ? 'secondary' : 'primary'}
                          size="sm"
                          text={intl.string(t.BADGE_DIRECTORY_CTA_WORK_WITH_US)}
                          onClick={() => window.open(STAFF_LINK, '_blank', 'noreferrer')}
                        />
                      )}
                    </div>
                  )}

                  {hasTiers && (
                    <BadgeTiers
                      badge={isOwn ? counted : badge}
                      owner={owner}
                      isLocked={isOwn && isLockedByNitro(badge, viewer)}
                    />
                  )}

                  {goneNotice}
                </div>
              )}

              {!hasCard && goneNotice}
            </div>
          </div>
        </ScrollerNone>
      </div>
    </HeadingLevel>
  );
};

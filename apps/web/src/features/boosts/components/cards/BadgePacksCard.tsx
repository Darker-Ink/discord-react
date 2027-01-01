import { intl, t } from '@discord/i18n';
import { Button, Text, Tooltip } from 'discord-mana';
import { useState } from 'react';
import animatedPicture from '@/features/boosts/assets/badge-packs-animated.png';
import stillPicture from '@/features/boosts/assets/badge-packs.png';
import { useBadgePacks } from '@/features/boosts/hooks/useBadgePacks';
import { useHasServerTag } from '@/features/boosts/hooks/useHasServerTag';
import { usePowerupImage } from '@/features/boosts/hooks/usePowerupImage';
import { getEnabledLine, getEndingLine } from '@/features/boosts/lib/powerupStatus';
import { boostModals } from '@/features/boosts/modals';
import styles from './PerkCard.module.css';
import { PowerupCard } from './PowerupCard';

const PICTURE = { staticImageUrl: stillPicture, animatedImageUrl: animatedPicture };

/** All packs of badges for the server's tag. They're in a modal of their own. */
export const BadgePacksCard = ({ guildId }: { guildId: string }) => {
  const [isHovered, setIsHovered] = useState(false);
  const { isOn, endsAt, cost, isMinimumCost } = useBadgePacks(guildId);
  const hasTag = useHasServerTag(guildId);
  const picture = usePowerupImage(PICTURE, isHovered);
  const button = <Button fullWidth text={intl.string(t.POWERUP_GROUP_BADGE_PACKS_VIEW_CTA)} />;

  const getStatus = () => {
    if (endsAt) {
      return getEndingLine(endsAt);
    }

    return isOn ? getEnabledLine() : null;
  };

  return (
    <PowerupCard
      title={intl.string(t.POWERUP_GROUP_BADGE_PACKS_TITLE)}
      isOn={isOn}
      status={getStatus()}
      cost={cost}
      isMinimumCost={isMinimumCost}
      picture={<img className={`${styles.image} ${styles.picture}`} src={picture} alt="" />}
      actions={
        hasTag ? (
          button
        ) : (
          <Tooltip asContainer text={intl.string(t.POWERUP_GROUP_BADGE_PACKS_VIEW_CTA_TOOLTIP)} delay={100}>
            {button}
          </Tooltip>
        )
      }
      onClick={() => void boostModals.badgePacks.open({ guildId })}
      onHover={setIsHovered}
    >
      <Text className={styles.description} variant="body-sm/normal" color={isOn ? 'text-default' : 'text-muted'}>
        {intl.string(t.POWERUP_GROUP_BADGE_PACKS_DESCRIPTION)}
      </Text>
    </PowerupCard>
  );
};

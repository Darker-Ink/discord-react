import type { Powerup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { BoostGemIcon, BoostGemSlashIcon, Button, RichTooltip, type ButtonProps, type IconSize } from 'discord-mana';
import { usePowerup } from '@/features/boosts/hooks/usePowerup';
import { useGuildBoosts } from '@/features/boosts/hooks/useGuildBoosts';
import { useEnablePowerup } from '@/features/boosts/hooks/useTogglePowerup';
import { getIncludedText } from '@/features/boosts/lib/powerupStatus';
import { getRefundText } from '@/features/boosts/lib/powerupText';
import { getPowerupLevelSku } from '@discord/core';
import { boostModals } from '@/features/boosts/modals';
import { useErrorToast } from '@/features/boosts/hooks/useErrorToast';
import styles from './EnableButton.module.css';

interface EnableButtonProps {
  guildId: string;
  powerup: Powerup;

  /** Only the number of boosts, without the word. */
  isCompact?: boolean;

  /** As wide as there's room. */
  isWide?: boolean;

  iconSize?: IconSize;
  size?: ButtonProps['size'];

  /** Takes care of what went wrong. Without it, that's a toast. */
  onError?: (error: string | undefined) => void;

  className?: string;
}

/** Gets a perk for the server's boosts, or gives it back after asking. */
export const EnableButton = ({
  guildId,
  powerup,
  isCompact = false,
  isWide = false,
  iconSize = 'sm',
  size,
  onError,
  className,
}: EnableButtonProps) => {
  const { catalog } = useGuildBoosts(guildId);
  const { status, isOn, isBlocked, blockedReason } = usePowerup(guildId, powerup);
  const { enable, isPending, error } = useEnablePowerup(guildId, powerup);
  const Icon = isOn ? BoostGemSlashIcon : BoostGemIcon;
  const label = intl.string(isOn ? t.SKILL_TREES_SKILL_DEACTIVATE_PERK : t.SKILL_TREES_SKILL_ACTIVATE_PERK);

  useErrorToast(error, onError);

  const getTooltip = () => {
    if (blockedReason) {
      return { body: blockedReason };
    }

    if (status.type === 'level') {
      const level = catalog.find(({ skuId }) => skuId === getPowerupLevelSku(powerup));

      return { title: intl.string(t.SKILL_TREES_SKILL_CANNOT_DEACTIVATE_PERK), body: getIncludedText(level) };
    }

    return status.type === 'bought' ? { title: label, body: getRefundText(powerup.cost) } : null;
  };

  const getText = () => {
    if (isCompact) {
      return powerup.cost.toString();
    }

    return intl.format(
      isOn ? t.SKILL_TREES_SKILL_DEACTIVATE_PERK_WITH_ICON : t.SKILL_TREES_SKILL_ACTIVATE_PERK_WITH_ICON,
      {
        boostCount: powerup.cost,

        dotHook: (_text, key) => (
          <span key={key} className={styles.dot}>
            {'\u2022'}
          </span>
        ),

        boostIconHook: (_text, key) => <Icon key={key} size={iconSize} color="currentColor" className={styles.icon} />,
      },
    );
  };

  const tooltip = getTooltip();

  return (
    <RichTooltip title={tooltip?.title} body={tooltip?.body ?? ''} shouldShow={tooltip !== null} delay={100}>
      <div className={clsx(styles.button, isWide && styles.wide, className)}>
        <Button
          variant={isOn ? 'secondary' : 'primary'}
          aria-label={label}
          disabled={isBlocked}
          loading={isPending}
          fullWidth={isWide}
          minWidth={0}
          size={size ?? (isCompact ? 'md' : undefined)}
          icon={isCompact ? Icon : undefined}
          text={getText()}
          onClick={(event) => {
            event.stopPropagation();

            if (isOn) {
              void boostModals.disablePowerup.open({ guildId, powerup });
            } else {
              void enable();
            }
          }}
        />
      </div>
    </RichTooltip>
  );
};

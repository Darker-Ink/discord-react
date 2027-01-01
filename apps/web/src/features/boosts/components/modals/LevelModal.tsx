import { BOOST_LEVEL_LIMITS, LEVEL_SKUS, type LevelPowerup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  BoostGemIcon,
  Button,
  ExpressiveModal,
  InlineNotice,
  Text,
  Tooltip,
  type IconProps,
  type ModalRenderProps,
} from 'discord-mana';
import { useEnablePowerup } from '@/features/boosts/hooks/useTogglePowerup';
import { usePowerup } from '@/features/boosts/hooks/usePowerup';
import { getLevelGraphic } from '@/features/boosts/lib/levelGraphics';
import { getRefundText } from '@/features/boosts/lib/powerupText';
import { boostModals } from '@/features/boosts/modals';
import { LevelPerkList } from './LevelPerkList';
import styles from './LevelModal.module.css';

const PinkGemIcon = (props: IconProps<'color'>) => (
  <BoostGemIcon {...props} color="var(--guild-boosting-pink-refresh)" />
);

interface LevelModalProps extends ModalRenderProps {
  guildId: string;
  powerup: LevelPowerup;
}

/** Everything that comes with a level. */
export const LevelModal = ({ guildId, powerup, onClose, transitionState }: LevelModalProps) => {
  const { isOn, status, canManage, isBlocked, blockedReason } = usePowerup(guildId, powerup);
  const { enable, isPending, error } = useEnablePowerup(guildId, powerup);
  const canToggle = canManage && status.type !== 'free';
  const boosts = BOOST_LEVEL_LIMITS[LEVEL_SKUS.indexOf(powerup.skuId) + 1]?.boosts ?? 0;

  return (
    <ExpressiveModal
      transitionState={transitionState}
      onClose={() => void onClose()}
      graphic={getLevelGraphic(powerup.skuId)}
      title={powerup.title}
      subtitle={{
        text: intl.formatToPlainString(t.PREMIUM_GUILD_PERKS_MODAL_HEADER_SUBSCRIPTION_COUNT, {
          subscriptions: boosts,
        }),

        leadingIcon: PinkGemIcon,
      }}
      actions={
        canToggle && !isOn
          ? [
              {
                text: intl.string(t.SKILL_TREES_SKILL_ACTIVATE_LEVEL),
                icon: BoostGemIcon,
                variant: 'primary',
                size: 'md',
                disabled: isBlocked,
                loading: isPending,
                onClick: () => void enable(),
              },
            ]
          : undefined
      }
      actionBarInput={
        canToggle && isOn ? (
          <Tooltip text={getRefundText(powerup.cost)} delay={100}>
            <Button
              variant="secondary"
              size="md"
              fullWidth
              disabled={isBlocked}
              loading={isPending}
              text={intl.string(t.SKILL_TREES_SKILL_DEACTIVATE_LEVEL)}
              onClick={() => void boostModals.disablePowerup.open({ guildId, powerup })}
            />
          </Tooltip>
        ) : undefined
      }
    >
      <LevelPerkList powerup={powerup} />

      {canToggle && !isOn && blockedReason && (
        <div className={styles.notice}>
          <InlineNotice type="info" message={blockedReason} role="none" />
        </div>
      )}

      {error && (
        <Text variant="body-sm/semibold" color="text-feedback-critical">
          {error}
        </Text>
      )}
    </ExpressiveModal>
  );
};

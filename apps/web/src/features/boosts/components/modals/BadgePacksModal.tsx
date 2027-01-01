import { PowerupSku } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { closeAllModals, Modal, Text, type ModalRenderProps } from 'discord-mana';
import { useBadgePacks } from '@/features/boosts/hooks/useBadgePacks';
import { useGuildBoosts } from '@/features/boosts/hooks/useGuildBoosts';
import { useHasServerTag } from '@/features/boosts/hooks/useHasServerTag';
import { configurePowerup } from '@/features/boosts/lib/configurePowerup';
import { openPowerup } from '@/features/boosts/lib/openPowerup';
import styles from './BadgePacksModal.module.css';
import { PackCard } from './PackCard';

interface BadgePacksModalProps extends ModalRenderProps {
  guildId: string;
}

/** The packs of badges that a server can get for its tag. */
export const BadgePacksModal = ({ guildId, onClose, transitionState }: BadgePacksModalProps) => {
  const { catalog, canManage } = useGuildBoosts(guildId);
  const { packs } = useBadgePacks(guildId);
  const hasTag = useHasServerTag(guildId);

  const openTag = () => {
    const tag = catalog.find(({ skuId }) => skuId === PowerupSku.ServerTag);

    closeAllModals();

    if (hasTag) {
      configurePowerup(guildId, PowerupSku.ServerTag);
    } else if (tag) {
      openPowerup(guildId, tag);
    }
  };

  return (
    <Modal
      transitionState={transitionState}
      onClose={() => void onClose()}
      title={intl.string(t.POWERUP_GROUP_BADGE_PACKS_TITLE)}
      subtitle={intl.string(t.POWERUP_GROUP_BADGE_PACKS_MODAL_DESCRIPTION)}
      actionBarInput={
        hasTag ? undefined : (
          <div className={styles.info}>
            <Text variant="body-sm/semibold" color="text-feedback-warning">
              {intl.string(t.POWERUP_GROUP_BADGE_PACKS_MODAL_INFO)}
            </Text>
          </div>
        )
      }
      actions={
        canManage
          ? [
              {
                variant: hasTag ? 'secondary' : 'primary',

                text: intl.string(
                  hasTag ? t.POWERUP_GROUP_BADGE_PACKS_MODAL_EDIT_BUTTON : t.PREMIUM_GUILD_UNLOCK_WTH_BOOSTING_CTA,
                ),

                onClick: openTag,
              },
            ]
          : []
      }
    >
      <div className={styles.packs}>
        {packs.map((powerup) => (
          <PackCard key={powerup.skuId} guildId={guildId} powerup={powerup} />
        ))}
      </div>
    </Modal>
  );
};

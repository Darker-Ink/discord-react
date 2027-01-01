import { getPowerupLevelSku, HelpArticle, PowerupSku, type PerkPowerup } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  CircleInformationIcon,
  LegacyModalCloseButton,
  GradientWrapper,
  Heading,
  ModalRoot,
  Text,
  type ModalRenderProps,
} from 'discord-mana';
import { useState } from 'react';
import { PowerupImage } from '@/features/boosts/components/cards/PowerupImage';
import { LinkPreview } from '@/features/boosts/components/preview/LinkPreview';
import { RoleStylesPreview } from '@/features/boosts/components/preview/RoleStylesPreview';
import { TagBadgePreview } from '@/features/boosts/components/preview/TagBadgePreview';
import { useGuildBoosts } from '@/features/boosts/hooks/useGuildBoosts';
import { helpArticle } from '@/shared/lib/helpArticle';
import { PerkActions } from './PerkActions';
import styles from './PerkModal.module.css';

interface PerkModalProps extends ModalRenderProps {
  guildId: string;
  powerup: PerkPowerup;
}

/** What a perk is, with something to try for the ones that have it. */
export const PerkModal = ({ guildId, powerup, onClose, transitionState }: PerkModalProps) => {
  const { title, description, skuId, cooldownDays = 0 } = powerup;
  const { catalog, canManage } = useGuildBoosts(guildId);
  const [error, setError] = useState<string>();
  const level = catalog.find((other) => other.skuId === getPowerupLevelSku(powerup));

  const previews: Record<string, () => React.ReactNode> = {
    [PowerupSku.ServerTag]: () => <TagBadgePreview guildId={guildId} />,
    [PowerupSku.RoleStyles]: () => <RoleStylesPreview />,
    [PowerupSku.VanityUrl]: () => <LinkPreview />,
  };

  const preview = previews[skuId]?.();

  return (
    <ModalRoot className={styles.modal} size="dynamic" transitionState={transitionState} aria-label={title}>
      <div className={styles.columns}>
        <div className={styles.sidebar}>
          <GradientWrapper className={styles.picture}>
            <PowerupImage className={styles.image} powerup={powerup} />
          </GradientWrapper>

          <div className={styles.details}>
            <Heading variant="heading-xl/semibold">{title}</Heading>

            <Text className={styles.description} variant="body-md/normal">
              {description}
            </Text>

            {cooldownDays > 0 && (
              <div className={styles.cooldown}>
                <CircleInformationIcon size="xs" color="var(--text-muted)" />

                <Text variant="body-sm/medium" color="text-muted">
                  {intl.formatToPlainString(t.POWERUP_COOLDOWN_WARNING, { cooldownDays })}
                </Text>
              </div>
            )}

            {level && (
              <Text className={styles.description} variant="body-sm/normal">
                {intl.formatToPlainString(t.POWERUP_PREVIEW_MODAL_UNBUNDLED_PERK_DESCRIPTION, { level: level.title })}
              </Text>
            )}

            {skuId === PowerupSku.VanityUrl && (
              <Text variant="body-sm/medium">
                {intl.format(t.SKILL_TREES_LEARN_MORE, { helpDeskArticle: helpArticle(HelpArticle.VanityUrl) })}
              </Text>
            )}

            {error && (
              <Text className={styles.error} variant="body-sm/semibold" color="text-feedback-critical">
                {error}
              </Text>
            )}

            {canManage && (
              <div className={styles.footer}>
                <PerkActions guildId={guildId} powerup={powerup} onError={setError} />
              </div>
            )}
          </div>
        </div>

        {preview && <div className={styles.preview}>{preview}</div>}
      </div>

      <LegacyModalCloseButton className={styles.close} onClick={() => void onClose()} />
    </ModalRoot>
  );
};

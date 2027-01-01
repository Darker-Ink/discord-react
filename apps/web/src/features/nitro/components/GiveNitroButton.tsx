import { intl, t } from '@discord/i18n';
import { ButtonColors, ButtonLooks, GiftIcon, LegacyButton } from 'discord-mana';
import { openNitro } from '@/features/nitro/lib/openNitro';
import styles from './GiveNitroButton.module.css';

/** Goes to Discord's page, as nothing is bought here. */
export const GiveNitroButton = ({ className }: { className?: string }) => (
  <LegacyButton
    color={ButtonColors.WHITE}
    look={ButtonLooks.OUTLINED}
    className={className}
    innerClassName={styles.content}
    onClick={openNitro}
  >
    <GiftIcon size="custom" width={16} height={16} color="currentColor" className={styles.icon} />
    {intl.string(t.GIFT_NITRO)}
  </LegacyButton>
);

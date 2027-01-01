import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { ButtonColors, ButtonLooks, LegacyButton, NitroWheelIcon } from 'discord-mana';
import { openNitro } from '@/features/nitro/lib/openNitro';
import styles from './GetNitroButton.module.css';

interface GetNitroButtonProps {
  isBasic?: boolean;
  hasIcon?: boolean;
  className?: string;
}

/** Goes to Discord's page, as nothing is bought here. */
export const GetNitroButton = ({ isBasic = false, hasIcon = false, className }: GetNitroButtonProps) => (
  <LegacyButton
    color={isBasic ? ButtonColors.WHITE : ButtonColors.BRAND_INVERTED}
    look={isBasic ? ButtonLooks.OUTLINED : ButtonLooks.FILLED}
    className={className}
    innerClassName={clsx(styles.content, !isBasic && styles.inverted)}
    onClick={openNitro}
  >
    {hasIcon && <NitroWheelIcon size="custom" width={24} height={20} color="currentColor" className={styles.icon} />}
    {intl.string(t.APPLICATION_STORE_GET_PREMIUM)}
  </LegacyButton>
);

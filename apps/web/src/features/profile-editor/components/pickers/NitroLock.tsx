import { intl, t } from '@discord/i18n';
import { IconBadge, NitroWheelIcon, tokens, type IconProps } from 'discord-mana';
import styles from './NitroLock.module.css';

const Wheel = (props: IconProps<'color'>) => <NitroWheelIcon {...props} size="custom" width={14} height={14} />;

/** On what came with Nitro and can't be used without it. */
export const NitroLock = () => (
  <IconBadge
    icon={Wheel}
    color={tokens.colors.ICON_OVERLAY_DARK.css}
    className={styles.lock}
    aria-label={intl.string(t.COLLECTIBLES_NITRO_EXCLUSIVE)}
  />
);

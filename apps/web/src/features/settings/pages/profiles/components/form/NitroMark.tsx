import { intl, t } from '@discord/i18n';
import { NitroWheelIcon, Tooltip } from 'discord-mana';
import styles from './NitroMark.module.css';

/** Next to the title of what only works with Nitro. */
export const NitroMark = () => (
  <Tooltip text={intl.string(t.PROFILE_CUSTOMIZATION_NITRO_ICON_TOOLTIP)} ariaHidden>
    <NitroWheelIcon
      size="xs"
      color="currentColor"
      className={styles.icon}
      aria-label={intl.string(t.PROFILE_CUSTOMIZATION_NITRO_ICON_TOOLTIP)}
    />
  </Tooltip>
);

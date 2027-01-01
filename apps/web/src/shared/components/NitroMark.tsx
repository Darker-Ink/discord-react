import { intl, t } from '@discord/i18n';
import { NitroWheelIcon, Tooltip, type IconProps } from 'discord-mana';

/** Says that something is only there with Nitro. */
export const NitroMark = (props: Pick<IconProps<'color'>, 'size' | 'color'>) => {
  const label = intl.string(t.PROFILE_CUSTOMIZATION_NITRO_ICON_TOOLTIP);

  return (
    <Tooltip text={label} ariaHidden>
      <NitroWheelIcon {...props} aria-label={label} />
    </Tooltip>
  );
};

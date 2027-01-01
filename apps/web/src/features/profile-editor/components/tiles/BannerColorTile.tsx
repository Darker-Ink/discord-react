import { intl, t } from '@discord/i18n';
import { CustomColorPicker, hex2int, int2hex, Popout } from 'discord-mana';
import { useRef } from 'react';
import { StyleGroup } from '@/features/profile-editor/components/panel/StyleGroup';
import { useAvatarColors } from '@/features/profile-form/hooks/useAvatarColors';
import { EditTile } from './EditTile';
import type { TileProps } from './tileProps';
import styles from './BannerTile.module.css';

/** What's behind the avatar without Nitro. */
export const BannerColorTile = ({ form, isDisabled }: TileProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const suggestedColors = useAvatarColors(form);
  const color = form.draft.accentColor ?? form.saved.accentColor ?? hex2int(suggestedColors[0]);
  const title = intl.string(t.USER_SETTINGS_BANNER_COLOR_TITLE);

  return (
    <StyleGroup title={title} isDisabled={isDisabled}>
      <Popout
        targetElementRef={ref}
        renderPopout={() => (
          <CustomColorPicker
            value={color}
            suggestedColors={suggestedColors}
            showEyeDropper
            onChange={(accentColor) => form.change({ accentColor })}
          />
        )}
      >
        {({ onClick, 'aria-expanded': ariaExpanded }) => (
          <EditTile
            hasShade
            isWide
            isDisabled={isDisabled}
            buttonRef={ref}
            label={title}
            actionLabel={intl.string(t.USER_PROFILE_EDITING_CHANGE_BANNER_COLOR_BUTTON)}
            value={int2hex(color)}
            aria-expanded={ariaExpanded}
            onClick={() => onClick()}
          >
            {() => <div className={styles.banner} style={{ backgroundColor: int2hex(color) }} />}
          </EditTile>
        )}
      </Popout>
    </StyleGroup>
  );
};

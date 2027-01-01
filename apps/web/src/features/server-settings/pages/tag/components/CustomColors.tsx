import { intl, t, type PlainMessage } from '@discord/i18n';
import {
  CustomColorPicker,
  EyeDropperIcon,
  GUILD_TAG_BADGE_COLOR_PRESETS,
  GUILD_TAG_BADGES,
  hex2int,
  int2hex,
  Popout,
  Text,
} from 'discord-mana';
import { useRef } from 'react';
import { tagDraft, type TagValues } from '@/features/server-settings/pages/tag/lib/tagValues';
import styles from './CustomColors.module.css';
import { PickerItem } from './PickerItem';

interface ColorColumnProps {
  label: PlainMessage;
  color: string;
  onChange: (color: string) => void;
}

const ColorColumn = ({ label, color, onChange }: ColorColumnProps) => (
  <div className={styles.column}>
    <div className={styles.swatch} style={{ backgroundColor: color }} />

    <Text variant="body-xs/medium" color="text-default">
      {intl.string(label)}
    </Text>

    <CustomColorPicker
      className={styles.picker}
      value={hex2int(color)}
      eagerUpdate
      showEyeDropper
      wrapperComponentType="div"
      onChange={(changed) => onChange(int2hex(changed))}
    />
  </div>
);

const [FIRST] = GUILD_TAG_BADGE_COLOR_PRESETS;

/** Opens a picker for colors that aren't among the presets. */
export const CustomColors = ({ values, isSelected }: { values: TagValues; isSelected: boolean }) => {
  const ref = useRef<HTMLDivElement>(null);
  const primary = values.badge_color_primary ?? FIRST!.primary;
  const secondary = values.badge_color_secondary ?? FIRST!.secondary;

  const renderPopout = () => (
    <div className={styles.popout}>
      <Text className={styles.title} variant="body-xs/semibold" color="text-default">
        {intl.string(t.USER_SETTINGS_PROFILE_CUSTOM_COLORS)}
      </Text>

      <div className={styles.columns}>
        <ColorColumn
          label={t.USER_SETTINGS_PROFILE_THEME_PRIMARY}
          color={primary}
          onChange={(color) => tagDraft.change({ badge_color_primary: color })}
        />

        {GUILD_TAG_BADGES[values.badge].colors > 1 && (
          <ColorColumn
            label={t.USER_SETTINGS_PROFILE_THEME_ACCENT}
            color={secondary}
            onChange={(color) => tagDraft.change({ badge_color_secondary: color })}
          />
        )}
      </div>
    </div>
  );

  return (
    <Popout targetElementRef={ref} position="top" renderPopout={renderPopout}>
      {({ onClick, ...popoutProps }) => (
        <PickerItem
          {...popoutProps}
          id="custom"
          innerRef={ref}
          label={intl.formatToPlainString(t.GUILD_SETTINGS_TAGS_CUSTOM_COLOR_A11Y_LABEL, {
            primaryColor: primary,
            secondaryColor: secondary,
          })}
          isSelected={isSelected}
          onSelect={onClick}
        >
          <EyeDropperIcon size="custom" width={20} height={20} />
        </PickerItem>
      )}
    </Popout>
  );
};

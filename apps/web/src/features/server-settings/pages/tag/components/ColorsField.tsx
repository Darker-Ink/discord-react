import { intl, t } from '@discord/i18n';
import { Field, getGuildTagBadgePresetURL, GUILD_TAG_BADGE_COLOR_PRESETS, RefreshIcon, Tooltip } from 'discord-mana';
import { COLOR_NAMES } from '@/features/server-settings/pages/tag/lib/colorNames';
import { tagDraft, type TagValues } from '@/features/server-settings/pages/tag/lib/tagValues';
import { SwatchGroup } from '@/shared/components/Swatches';
import styles from './ColorsField.module.css';
import { CustomColors } from './CustomColors';
import { PickerItem } from './PickerItem';

const SIZE = 32;

const getColorName = (color: string) => {
  const name = COLOR_NAMES[color];

  return name ? intl.string(name) : color;
};

/** The two colors of the badge. */
export const ColorsField = ({ values }: { values: TagValues }) => {
  const { badge, badge_color_primary: selectedPrimary, badge_color_secondary: selectedSecondary } = values;
  const isDefault = selectedPrimary === null && selectedSecondary === null;
  const label = intl.string(t.GUILD_SETTINGS_TAGS_CHOOSE_COLOR_TITLE);
  const defaultLabel = intl.string(t.GUILD_SETTINGS_TAGS_DEFAULT_COLOR_A11Y_LABEL);

  const isSelected = ({ primary, secondary }: { primary: string; secondary: string }) => {
    return primary === selectedPrimary && secondary === selectedSecondary;
  };

  const select = (primary: string | null, secondary: string | null) => {
    tagDraft.change({ badge_color_primary: primary, badge_color_secondary: secondary });
  };

  return (
    <Field label={label}>
      <div className={styles.field}>
        <SwatchGroup label={label}>
          {GUILD_TAG_BADGE_COLOR_PRESETS.map((preset) => {
            const { primary, secondary } = preset;

            const url = getGuildTagBadgePresetURL({
              badge,
              primaryColor: primary,
              secondaryColor: secondary,
              size: SIZE,
            });

            return (
              <PickerItem
                key={primary}
                id={primary}
                label={intl.formatToPlainString(t.GUILD_SETTINGS_TAGS_PRESET_PALETTE_COLOR_OPTION, {
                  primaryColor: getColorName(primary),
                  secondaryColor: getColorName(secondary),
                })}
                isSelected={isSelected(preset)}
                onSelect={() => select(primary, secondary)}
              >
                <img src={url ?? undefined} alt="" draggable={false} />
              </PickerItem>
            );
          })}

          <Tooltip text={defaultLabel}>
            <div>
              <PickerItem id="default" label={defaultLabel} isSelected={isDefault} onSelect={() => select(null, null)}>
                <img src={getGuildTagBadgePresetURL({ badge, size: SIZE }) ?? undefined} alt="" draggable={false} />

                <span className={styles.reset}>
                  <RefreshIcon size="custom" width={12} height={12} />
                </span>
              </PickerItem>
            </div>
          </Tooltip>

          <CustomColors
            values={values}
            isSelected={!isDefault && !GUILD_TAG_BADGE_COLOR_PRESETS.some((preset) => isSelected(preset))}
          />
        </SwatchGroup>
      </div>
    </Field>
  );
};

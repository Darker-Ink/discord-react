import { isEqual } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { DisplayNameEffects } from 'discord-mana';
import { describePreset, getColorPresets } from '@/features/profile-editor/lib/nameStyleOptions';
import { ColorList, ColorSwatch } from './ColorList';
import { CustomSwatch } from './CustomSwatch';
import { NameGradient } from './NameGradient';
import { GummySwatch } from './GummySwatch';
import { StyleSection } from './StyleSection';

interface ColorSectionProps {
  effect: number;
  colors: number[];
  defaultColor: number;
  onChange: (colors: number[]) => void;
}

/** One color for most effects, a few for the ones with a gradient. One's own, or ones that go together. */
export const ColorSection = ({ effect, colors, defaultColor, onChange }: ColorSectionProps) => {
  const presets = getColorPresets(effect);
  const isGummy = effect === DisplayNameEffects.GUMMY;
  const isGradient = !isGummy && colors.length > 1;
  const isPreset = presets.some((preset) => isEqual(preset, colors));
  const title = intl.string(t.DISPLAY_NAME_STYLES_MODAL_CHOOSE_COLOR);

  return (
    <StyleSection title={title}>
      <ColorList label={isGummy || isGradient ? intl.string(t.PICK_A_COLOR) : title}>
        {isGummy && <GummySwatch colors={colors} isCustom={!isPreset} onChange={onChange} />}
        {isGradient && <NameGradient colors={colors} onChange={onChange} />}

        {!isGummy && !isGradient && (
          <>
            <CustomSwatch
              color={colors[0] ?? defaultColor}
              isCustom={!isPreset && colors[0] !== defaultColor}
              onChange={(color) => onChange([color])}
            />

            <ColorSwatch
              id="default"
              colors={[defaultColor]}
              label={intl.string(t.DEFAULT)}
              isSelected={colors[0] === defaultColor}
              onSelect={() => onChange([defaultColor])}
            />
          </>
        )}

        {presets.map((preset, index) => (
          <ColorSwatch
            key={preset.join()}
            id={`preset-${index}`}
            colors={preset}
            label={describePreset(preset, index)}
            isGradient={isGradient}
            isSelected={isEqual(preset, colors)}
            onSelect={() => onChange(preset)}
          />
        ))}
      </ColorList>
    </StyleSection>
  );
};

import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  CircleInformationIcon,
  DisplayNameEffects,
  DisplayNameFonts,
  Text,
  Tooltip,
  useDisplayNameStylesFont,
} from 'discord-mana';
import { getFontName } from '@/features/profile-editor/lib/nameStyleNames';
import { FONTS, hasOtherLetters } from '@/features/profile-editor/lib/nameStyleOptions';
import { StyleSection } from './StyleSection';
import { StyleTile } from './StyleTile';
import tileStyles from './StyleTile.module.css';
import styles from './FontSection.module.css';

/** Two letters that show what a font is like. */
const SAMPLE = 'Gg';

interface FontTileProps {
  font: number;
  isSelected: boolean;
  onSelect: (font: number) => void;
}

const FontTile = ({ font, isSelected, onSelect }: FontTileProps) => {
  const name = getFontName(font);

  const fontClassName = useDisplayNameStylesFont({
    displayNameStyles: { fontId: font, effectId: DisplayNameEffects.SOLID, colors: [] },
    compensateForSafari: false,
  });

  return (
    <Tooltip text={name} asContainer>
      <StyleTile isSelected={isSelected} className={styles.font} aria-label={name} onClick={() => onSelect(font)}>
        <Text
          variant="body-lg/semibold"
          color={isSelected ? 'text-strong' : 'text-default'}
          className={clsx(styles.sample, fontClassName)}
        >
          {SAMPLE}
        </Text>
      </StyleTile>
    </Tooltip>
  );
};

interface FontSectionProps {
  /** Most fonts can't write all of them. */
  name: string;

  selectedFont: number;
  onSelect: (font: number) => void;
}

export const FontSection = ({ name, selectedFont, onSelect }: FontSectionProps) => (
  <StyleSection title={intl.string(t.DISPLAY_NAME_STYLES_MODAL_CHOOSE_FONT)}>
    <div className={tileStyles.tiles}>
      {FONTS.map((font) => (
        <FontTile key={font} font={font} isSelected={font === selectedFont} onSelect={onSelect} />
      ))}

      {selectedFont !== DisplayNameFonts.DEFAULT && hasOtherLetters(name) && (
        <div className={styles.notice}>
          <CircleInformationIcon size="lg" />

          <Text variant="body-sm/normal" color="text-subtle">
            {intl.string(t.DISPLAY_NAME_STYLES_MODAL_NON_LATIN_DISCLAIMER)}
          </Text>
        </div>
      )}
    </div>
  </StyleSection>
);

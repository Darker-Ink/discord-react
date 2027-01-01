import { intl, t } from '@discord/i18n';
import { DisplayNameEffectDisplayTypes, DisplayNameFonts, UserNameWithEffects } from 'discord-mana';
import { getEffectName } from '@/features/profile-editor/lib/nameStyleNames';
import { EFFECTS, getDefaultColors } from '@/features/profile-editor/lib/nameStyleOptions';
import { StyleSection } from './StyleSection';
import { StyleTile } from './StyleTile';
import tileStyles from './StyleTile.module.css';
import styles from './EffectSection.module.css';

interface EffectSectionProps {
  selectedEffect: number;
  textColor: number;
  onSelect: (effect: number) => void;
}

export const EffectSection = ({ selectedEffect, textColor, onSelect }: EffectSectionProps) => (
  <StyleSection title={intl.string(t.DISPLAY_NAME_STYLES_MODAL_CHOOSE_EFFECT)}>
    <div className={tileStyles.tiles}>
      {EFFECTS.map((effect) => (
        <StyleTile key={effect} isSelected={effect === selectedEffect} onClick={() => onSelect(effect)}>
          <UserNameWithEffects
            userName={getEffectName(effect)}
            displayNameStyles={{
              fontId: DisplayNameFonts.DEFAULT,
              effectId: effect,
              colors: getDefaultColors(effect, textColor),
            }}
            effectDisplayType={DisplayNameEffectDisplayTypes.ANIMATED}
            textClassName={styles.name}
            loop
            inProfile
          />
        </StyleTile>
      ))}
    </div>
  </StyleSection>
);

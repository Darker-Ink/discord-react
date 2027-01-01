import { intl, t } from '@discord/i18n';
import { Field } from 'discord-mana';
import { profileDraft, type TraitSlot } from '@/features/server-settings/pages/profile/lib/profileValues';
import type { ProfileSectionProps } from '@/features/server-settings/pages/profile/lib/sectionProps';
import { TraitField } from './TraitField';
import styles from './TraitsSection.module.css';

export const TraitsSection = ({ profile, values, disabled }: ProfileSectionProps) => {
  const update = (index: number, changes: Partial<TraitSlot>) => {
    profileDraft.change({
      traits: values.traits.map((trait, other) => (other === index ? { ...trait, ...changes } : trait)),
    });
  };

  return (
    <Field
      label={intl.string(t.GUILD_PROFILE_SETTINGS_TRAITS_TITLE)}
      description={intl.string(t.GUILD_PROFILE_SETTINGS_TRAITS_DESCRIPTION)}
    >
      <div className={styles.grid}>
        {values.traits.map((trait, index) => (
          <TraitField
            key={index}
            guildId={profile.id}
            trait={trait}
            number={index + 1}
            disabled={disabled}
            onChange={(changes) => update(index, changes)}
          />
        ))}
      </div>
    </Field>
  );
};

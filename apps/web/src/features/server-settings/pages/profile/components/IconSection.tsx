import { intl, t } from '@discord/i18n';
import { Button, Field, FocusRing } from 'discord-mana';
import { useState } from 'react';
import { changeIcon } from '@/features/server-settings/pages/profile/lib/changeIcon';
import { profileDraft } from '@/features/server-settings/pages/profile/lib/profileValues';
import type { ProfileSectionProps } from '@/features/server-settings/pages/profile/lib/sectionProps';
import { ImageInput } from '@/shared/components/ImageUpload';
import styles from './IconSection.module.css';

export const IconSection = ({ values, disabled }: ProfileSectionProps) => {
  const [filename, setFilename] = useState<string | null>(null);
  const label = intl.string(t.GUILD_PROFILE_SETTINGS_CHANGE_ICON);

  const remove = () => {
    setFilename(null);
    profileDraft.change({ icon: null });
  };

  return (
    <section>
      <Field
        label={intl.string(t.GUILD_PROFILE_SETTINGS_ICON)}
        description={intl.string(t.GUILD_PROFILE_SETTINGS_ICON_DESCRIPTION)}
      >
        <div className={styles.buttons}>
          <FocusRing within>
            <div className={styles.change}>
              <Button size="sm" variant="primary" text={label} disabled={disabled} tabIndex={-1} />

              <ImageInput
                disabled={disabled}
                aria-label={
                  filename ? intl.formatToPlainString(t.GUILD_PROFILE_SETTINGS_CHANGE_ICON_A11Y, { filename }) : label
                }
                onChange={(_, file) => changeIcon(file, () => setFilename(file.name))}
              />
            </div>
          </FocusRing>

          {values.icon !== null && (
            <Button
              size="sm"
              variant="critical-secondary"
              text={intl.string(t.GUILD_PROFILE_SETTINGS_REMOVE_ICON)}
              disabled={disabled}
              onClick={remove}
            />
          )}
        </div>
      </Field>
    </section>
  );
};

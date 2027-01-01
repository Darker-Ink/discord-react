import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { EditableText, Text } from 'discord-mana';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import styles from './EditableNames.module.css';

export const PronounsField = ({ form: { guildId, draft, saved, main, change } }: { form: ProfileForm }) => {
  const own = draft.pronouns ?? saved.pronouns;
  const shown = own || (guildId ? main.pronouns : '');

  return (
    <div className={clsx(styles.field, styles.pronouns)}>
      <EditableText
        label={intl.string(t.USER_PROFILE_EDITING_PRONOUNS)}
        hideLabel
        value={own}
        placeholder={intl.string(
          guildId ? t.USER_PROFILE_EDITING_SERVER_PRONOUNS_PLACEHOLDER : t.USER_PROFILE_EDITING_PRONOUNS_PLACEHOLDER,
        )}
        maxLength={MaxLength.Pronouns}
        size="sm"
        paddingBlock="md"
        paddingInline="sm"
        fullWidth={false}
        defaultDirty
        scrollIntoViewOnFocus
        autoComplete="off"
        spellCheck={false}
        preview={
          shown ? (
            <Text variant="body-sm/normal" color="text-strong" className={styles.shownPronouns}>
              {shown}
            </Text>
          ) : null
        }
        onCommit={(pronouns) => change({ pronouns })}
      />
    </div>
  );
};

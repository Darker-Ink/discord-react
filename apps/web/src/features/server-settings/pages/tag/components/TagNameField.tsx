import { HelpArticle, MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Field, getGuildTagBadgePresetURL, Text } from 'discord-mana';
import { SAMPLE_TAG, tagDraft, toBadgeValue, type TagValues } from '@/features/server-settings/pages/tag/lib/tagValues';
import { NoteBlock } from '@/shared/components/NoteBlock';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './TagNameField.module.css';

interface TagNameFieldProps {
  values: TagValues;

  /** Members lose the tag when its text changes. */
  isChanged: boolean;

  isDisabled: boolean;
}

export const TagNameField = ({ values, isChanged, isDisabled }: TagNameFieldProps) => {
  const { preset, ...colors } = toBadgeValue(values);

  return (
    <div>
      <Field label={intl.string(t.GUILD_SETTINGS_TAGS_CHOOSE_NAME_TITLE)}>
        {({ controlId }) => (
          <div className={styles.row}>
            <div className={styles.box}>
              <img src={getGuildTagBadgePresetURL({ badge: preset, ...colors, size: 40 }) ?? undefined} alt="" />

              <input
                id={controlId}
                className={styles.input}
                autoFocus={!isDisabled}
                maxLength={MaxLength.ServerTag}
                placeholder={SAMPLE_TAG}
                value={values.tag ?? ''}
                onChange={({ currentTarget }) => tagDraft.change({ tag: currentTarget.value })}
              />
            </div>

            <Text variant="body-xs/medium" color="text-muted">
              {intl.string(t.GUILD_SETTINGS_TAGS_CHOOSE_NAME_TOOLTIP_V2)}
            </Text>
          </div>
        )}
      </Field>

      {isChanged && (
        <div className={styles.note}>
          <NoteBlock textVariant="body-xs/medium">
            {intl.format(t.GUILD_SETTINGS_TAGS_CHANGE_CLEAR_WARNING, {
              articleUrl: helpArticle(HelpArticle.ServerTags),
            })}
          </NoteBlock>
        </div>
      )}
    </div>
  );
};

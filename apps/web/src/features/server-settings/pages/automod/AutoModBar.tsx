import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { UnsavedChangesBar, type UnsavedChanges } from '@/shared/components/UnsavedChanges';
import { closeRule, leaveEditor, saveOpenRule, useRuleEditor } from './lib/ruleEditor';
import styles from './AutoModBar.module.css';

const useHasOpenRule = () => useRuleEditor().rule !== null;

/** It's there as soon as a rule is open. */
const Bar = () => {
  const { rule, hasChanges, isSaving, error } = useRuleEditor();

  return (
    <UnsavedChangesBar
      message={
        hasChanges
          ? undefined
          : intl.formatToPlainString(t.GUILD_AUTOMOD_EDIT_NO_CHANGES, { ruleName: rule?.name ?? '' })
      }
      errorMessage={
        error ? (
          <Text className={styles.error} variant="body-md/normal" color="text-feedback-critical">
            {error}
          </Text>
        ) : undefined
      }
      isSaving={isSaving}
      isSaveDisabled={isSaving}
      resetLabel={intl.string(t.CANCEL)}
      onSave={() => void saveOpenRule()}
      onReset={closeRule}
    />
  );
};

export const autoModChanges: UnsavedChanges = {
  useHasChanges: useHasOpenRule,
  Bar,
  isNarrow: true,
  onLeave: leaveEditor,
};

/** As a part of the safety page, where leaving doesn't ask. */
export const autoModInSafetyChanges: UnsavedChanges = { ...autoModChanges, onLeave: (leave) => leave() };

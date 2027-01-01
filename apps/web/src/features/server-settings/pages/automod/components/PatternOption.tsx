import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { usePatternCheck } from '@/features/server-settings/pages/automod/hooks/usePatternCheck';
import { changeTrigger } from '@/features/server-settings/pages/automod/lib/ruleEditor';
import type { AutoModRule } from '@/features/server-settings/pages/automod/lib/ruleTypes';
import { MAX_PATTERNS } from '@/features/server-settings/pages/automod/lib/validateRule';
import { helpArticle } from '@/shared/lib/helpArticle';
import { FoldedOption } from './FoldedOption';
import { PatternField } from './PatternField';
import styles from './PatternOption.module.css';

/** Regular expressions, for what words alone can't find. */
export const PatternOption = ({ rule }: { rule: AutoModRule }) => {
  const { errors, hasErrors, message, checkPatterns, checkTyped } = usePatternCheck(rule);
  const patterns = rule.trigger_metadata.regex_patterns ?? [];
  const article = helpArticle(HelpArticle.AutoModPatterns);

  const change = (next: string[]) => {
    changeTrigger({ regex_patterns: next });
    void checkPatterns(next);
  };

  return (
    <FoldedOption title={intl.string(t.GUILD_AUTOMOD_REGEX_TEXTAREA_TITLE)} startsOpen={patterns.length > 0}>
      <PatternField patterns={patterns} errors={errors} limit={MAX_PATTERNS} onChange={change} onType={checkTyped} />

      <div className={styles.note}>
        {hasErrors ? (
          <Text tag="span" variant="body-xs/medium" color="text-feedback-critical">
            {message ?? intl.format(t.GUILD_AUTOMOD_REGEX_ERROR_HELP, { helpArticle: article })}
          </Text>
        ) : (
          <Text variant="body-xs/medium" color="text-muted">
            {intl.format(t.GUILD_AUTOMOD_REGEX_SUBTEXT, { helpArticle: article })}
          </Text>
        )}
      </div>
    </FoldedOption>
  );
};

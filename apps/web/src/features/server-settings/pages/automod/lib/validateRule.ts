import { intl, t } from '@discord/i18n';
import { AutoModerationRuleTriggerType } from 'discord-api-types/v10';
import { UserError } from '@/features/modals';
import type { AutoModRule } from './ruleTypes';

const MAX_KEYWORD_LENGTH = 60;
const MAX_PATTERN_LENGTH = 260;

export const MAX_MENTIONS = 50;

export const MAX_KEYWORDS = 1000;
export const MAX_PATTERNS = 10;

/** What's wrong with a list of words, for the text under it. */
export const findKeywordError = (words: string[], limit: number) => {
  if (words.length > limit) {
    return intl.formatToPlainString(t.GUILD_AUTOMOD_KEYWORD_ERROR_TOO_MANY_KEYWORDS, { limit });
  }

  const longWord = words.find((word) => word.length > MAX_KEYWORD_LENGTH);

  return longWord === undefined
    ? null
    : intl.formatToPlainString(t.GUILD_AUTOMOD_KEYWORD_ERROR_INVALID_KEYWORD_LENGTH, {
        keyword: longWord,
        max: MAX_KEYWORD_LENGTH,
        min: 1,
      });
};

const findWordsError = ({
  keyword_filter: words = [],
  regex_patterns: patterns = [],
}: AutoModRule['trigger_metadata']) => {
  if (words.length === 0 && patterns.length === 0) {
    return intl.string(t.GUILD_AUTOMOD_KEYWORD_ERROR_NO_KEYWORDS_OR_REGEX);
  }

  if (words.length > MAX_KEYWORDS) {
    return findKeywordError(words, MAX_KEYWORDS);
  }

  // The words themselves say what's wrong with them.
  if (findKeywordError(words, MAX_KEYWORDS)) {
    return intl.string(t.GUILD_AUTOMOD_KEYWORD_GENERIC_SAVE_ERROR);
  }

  if (patterns.length > MAX_PATTERNS) {
    return intl.formatToPlainString(t.GUILD_AUTOMOD_KEYWORD_ERROR_TOO_MANY_REGEX, { limit: MAX_PATTERNS });
  }

  return patterns.some((pattern) => pattern.length > MAX_PATTERN_LENGTH || pattern.length === 0)
    ? intl.string(t.GUILD_AUTOMOD_REGEX_GENERIC_SAVE_ERROR)
    : null;
};

const isMentionLimit = (limit = 0) => Number.isInteger(limit) && limit >= 1 && limit <= MAX_MENTIONS;

const findError = ({ trigger_type: type, trigger_metadata: metadata, actions }: AutoModRule) => {
  if (type === AutoModerationRuleTriggerType.MentionSpam && !isMentionLimit(metadata.mention_total_limit)) {
    return intl.formatToPlainString(t.COMMAND_VALIDATION_NUMBER_RANGE_ERROR, { minimum: 1, maximum: MAX_MENTIONS });
  }

  const error = type === AutoModerationRuleTriggerType.Keyword ? findWordsError(metadata) : null;

  return error ?? (actions.length === 0 ? intl.string(t.GUILD_AUTOMOD_ERROR_NO_ACTIONS) : null);
};

/** Throws what has to change before a rule can be saved. */
export const checkRule = (rule: AutoModRule) => {
  const error = findError(rule);

  if (error) {
    throw new UserError(error);
  }
};

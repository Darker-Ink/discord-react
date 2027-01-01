import { useEffect, useRef, useState } from 'react';
import {
  NO_ERRORS,
  readPatternErrors,
  type PatternErrors,
} from '@/features/server-settings/pages/automod/lib/patternErrors';
import type { AutoModRule } from '@/features/server-settings/pages/automod/lib/ruleTypes';
import { client } from '@/shared/lib/client';

const MIN_LENGTH = 3;
const TYPING_DELAY = 1000;

const check = async (rule: AutoModRule, patterns: string[]) => {
  if (patterns.length === 0) {
    return NO_ERRORS;
  }

  try {
    await client.autoMod.validateRule(rule.guild_id, {
      ...rule,
      trigger_metadata: { ...rule.trigger_metadata, regex_patterns: patterns },
    });

    return NO_ERRORS;
  } catch (error) {
    return readPatternErrors(error);
  }
};

/** Asks Discord about the patterns, and about the one that's being typed. */
export const usePatternCheck = (rule: AutoModRule) => {
  const [errors, setErrors] = useState(NO_ERRORS);
  const [typedErrors, setTypedErrors] = useState<PatternErrors>(NO_ERRORS);
  const timerRef = useRef(0);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const checkPatterns = async (patterns: string[]) => {
    clearTimeout(timerRef.current);

    const found = await check(rule, patterns);

    if (found) {
      setErrors(found);
      setTypedErrors((current) => (found.hasErrors ? current : NO_ERRORS));
    }
  };

  const checkTyped = (pattern: string) => {
    clearTimeout(timerRef.current);

    if (pattern.length >= MIN_LENGTH) {
      timerRef.current = window.setTimeout(() => {
        void check(rule, [pattern]).then((found) => found && setTypedErrors(found));
      }, TYPING_DELAY);
    }
  };

  const typedMessage = typedErrors.general ?? Object.values(typedErrors.patterns)[0]?.message;

  return {
    errors: errors.patterns,
    hasErrors: errors.hasErrors || typedErrors.hasErrors,
    message: errors.general ?? typedMessage,
    checkPatterns,
    checkTyped,
  };
};

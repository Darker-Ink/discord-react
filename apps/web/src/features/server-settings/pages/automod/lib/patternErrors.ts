import { APIError } from '@discord/core';
import { intl, t } from '@discord/i18n';

/** What Discord says about a pattern, and which part of it is wrong. */
export interface PatternError {
  message: string;
  start: number;
  length: number;
}

export interface PatternErrors {
  /** By the pattern. */
  patterns: Record<string, PatternError>;

  /** About all of them. */
  general?: string;

  hasErrors: boolean;
}

interface ServerError {
  _errors?: { message?: string }[];
  description?: string;
  erroring_character_offset?: number;
  erroring_character_length?: number;
}

export const NO_ERRORS: PatternErrors = { patterns: {}, hasErrors: false };

const getMessage = ({ _errors: errors }: ServerError) => {
  return errors?.[0]?.message ?? intl.string(t.GUILD_AUTOMOD_REGEX_GENERIC_SAVE_ERROR);
};

const toPatternError = (pattern: string, error: ServerError): PatternError => ({
  message: error.description ?? getMessage(error),
  start: error.erroring_character_offset ?? 0,
  length: error.erroring_character_length ?? pattern.length,
});

/** Null when the request failed for another reason. */
export const readPatternErrors = (error: unknown): PatternErrors | null => {
  const metadata = error instanceof APIError ? error.body.errors?.trigger_metadata : undefined;
  const found = (metadata as { regex_patterns?: Record<string, ServerError> } | undefined)?.regex_patterns;

  if (!found) {
    return null;
  }

  const { _errors: general, ...patterns } = found as Record<string, ServerError> & ServerError;
  const entries = Object.entries(patterns as Record<string, ServerError>);

  return {
    patterns: Object.fromEntries(entries.map(([pattern, details]) => [pattern, toPatternError(pattern, details)])),
    general: general?.length ? getMessage({ _errors: general }) : undefined,
    hasErrors: entries.length > 0 || Boolean(general?.length),
  };
};

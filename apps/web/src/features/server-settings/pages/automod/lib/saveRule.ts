import { APIError } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AutoModerationRuleTriggerType } from 'discord-api-types/v10';
import { errorMessage } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { tidyKeywords } from './keywords';
import { putRule } from './rules';
import { isDefaultRule, isNewRule, type AutoModRule } from './ruleTypes';
import { checkRule } from './validateRule';

const { Keyword, KeywordPreset } = AutoModerationRuleTriggerType;

const tidyRule = (rule: AutoModRule): AutoModRule => {
  const { trigger_type: type, trigger_metadata: metadata } = rule;

  if (type !== Keyword && type !== KeywordPreset) {
    return rule;
  }

  return {
    ...rule,
    trigger_metadata: {
      ...metadata,
      allow_list: tidyKeywords(metadata.allow_list ?? []),
      ...(type === Keyword && { keyword_filter: tidyKeywords(metadata.keyword_filter ?? []) }),
    },
  };
};

/** Roles that were deleted since can't be sent along. */
const withoutOldRoles = (rule: AutoModRule): AutoModRule => {
  const roles = client.stores.guilds.getState().guilds[rule.guild_id]?.roles ?? {};

  return { ...rule, exempt_roles: rule.exempt_roles.filter((id) => id in roles) };
};

const send = (rule: AutoModRule) => {
  const { id, guild_id: guildId, ...body } = rule;

  return isNewRule(rule) || isDefaultRule(rule)
    ? client.autoMod.createRule(guildId, body)
    : client.autoMod.updateRule(guildId, id, body);
};

/** Checks the rule first, and throws what's wrong with it. */
export const saveRule = async (rule: AutoModRule) => {
  const tidy = tidyRule(rule);

  checkRule(tidy);
  putRule(await send(withoutOldRoles(tidy)));
};

const isAboutPatterns = (error: unknown) => {
  return (
    error instanceof APIError &&
    Object.keys(error.fields).some((field) => field.startsWith('trigger_metadata.regex_patterns'))
  );
};

/** What the bar says when a rule couldn't be saved. */
export const getSaveError = (error: unknown) => {
  return isAboutPatterns(error) ? intl.string(t.GUILD_AUTOMOD_REGEX_GENERIC_SAVE_ERROR) : errorMessage(error);
};

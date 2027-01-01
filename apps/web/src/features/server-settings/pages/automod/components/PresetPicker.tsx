import { intl, t } from '@discord/i18n';
import { AutoModerationRuleKeywordPresetType } from 'discord-api-types/v10';
import { CheckboxGroup } from 'discord-mana';
import { changeTrigger } from '@/features/server-settings/pages/automod/lib/ruleEditor';

const PRESETS = [
  {
    value: AutoModerationRuleKeywordPresetType.Profanity,
    label: t.GUILD_AUTOMOD_DEFAULT_KEYWORD_LIST_PROFANITY_HEADER,
    description: t.GUILD_AUTOMOD_DEFAULT_KEYWORD_LIST_PROFANITY_SUBTITLE,
  },
  {
    value: AutoModerationRuleKeywordPresetType.Slurs,
    label: t.GUILD_AUTOMOD_DEFAULT_KEYWORD_LIST_SLURS_HEADER,
    description: t.GUILD_AUTOMOD_DEFAULT_KEYWORD_LIST_SLURS_SUBTITLE,
  },
  {
    value: AutoModerationRuleKeywordPresetType.SexualContent,
    label: t.GUILD_AUTOMOD_DEFAULT_KEYWORD_LIST_SEXUAL_CONTENT_HEADER,
    description: t.GUILD_AUTOMOD_DEFAULT_KEYWORD_LIST_SEXUAL_CONTENT_SUBTITLE,
  },
];

/** The lists of words that Discord keeps itself. */
export const PresetPicker = ({ presets }: { presets: AutoModerationRuleKeywordPresetType[] }) => (
  <CheckboxGroup
    selectedValues={presets}
    options={PRESETS.map(({ value, label, description }) => ({
      value,
      label: intl.string(label),
      description: intl.string(description),
    }))}
    onChange={(values) => changeTrigger({ presets: values.map(Number) })}
  />
);

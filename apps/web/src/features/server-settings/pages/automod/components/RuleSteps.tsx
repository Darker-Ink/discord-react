import { intl, t } from '@discord/i18n';
import { AutoModerationRuleTriggerType } from 'discord-api-types/v10';
import { ArrowSmallDownIcon, XSmallIcon } from 'discord-mana';
import { changeTrigger } from '@/features/server-settings/pages/automod/lib/ruleEditor';
import type { AutoModRule, RuleType } from '@/features/server-settings/pages/automod/lib/ruleTypes';
import { MAX_KEYWORDS } from '@/features/server-settings/pages/automod/lib/validateRule';
import { ExemptionPicker } from './ExemptionPicker';
import { FoldedOption } from './FoldedOption';
import { KeywordField } from './KeywordField';
import { MentionLimits } from './MentionLimits';
import { PatternOption } from './PatternOption';
import { PresetPicker } from './PresetPicker';
import { RuleActions } from './RuleActions';
import { RuleStep } from './RuleStep';
import { StepArrow } from './StepArrow';
import styles from './RuleSteps.module.css';

const MAX_ALLOWED_WORDS = 100;

const { Keyword, Spam, KeywordPreset, MentionSpam, MemberProfile } = AutoModerationRuleTriggerType;

/** When the rule applies. */
const TRIGGER_TITLES = {
  [Keyword]: t.GUILD_AUTOMOD_KEYWORD_FILTER_TRIGGER_HEADER,
  [MemberProfile]: t.GUILD_AUTOMOD_KEYWORD_FILTER_TRIGGER_HEADER,
  [Spam]: t.GUILD_AUTOMOD_ML_SPAM_FILTER_TRIGGER_HEADER,
  [KeywordPreset]: t.GUILD_AUTOMOD_DEFAULT_KEYWORD_LIST_TRIGGER_DESCRIPTION,
  [MentionSpam]: t.GUILD_AUTOMOD_MENTION_SPAM_FILTER_TRIGGER_HEADER,
} satisfies Record<RuleType, unknown>;

interface RuleProps {
  rule: AutoModRule;
}

const AllowedWords = ({ rule, limit }: RuleProps & { limit: number }) => {
  const words = rule.trigger_metadata.allow_list ?? [];

  return (
    <FoldedOption title={intl.string(t.GUILD_AUTOMOD_ALLOW_LIST_TITLE)} startsOpen={words.length > 0}>
      <KeywordField
        words={words}
        limit={limit}
        isInset
        hint={intl.string(t.GUILD_AUTOMOD_ALLOW_LIST_SUBTITLE)}
        onChange={(next) => changeTrigger({ allow_list: next })}
      />
    </FoldedOption>
  );
};

const renderTrigger = (rule: AutoModRule) => {
  const { trigger_type: type, trigger_metadata: metadata } = rule;

  if (type === KeywordPreset) {
    return (
      <>
        <PresetPicker presets={metadata.presets ?? []} />
        <AllowedWords rule={rule} limit={MAX_KEYWORDS} />
      </>
    );
  }

  if (type === MentionSpam) {
    return <MentionLimits rule={rule} />;
  }

  return (
    type !== Spam && (
      <>
        <KeywordField
          words={metadata.keyword_filter}
          limit={MAX_KEYWORDS}
          onChange={(words) => changeTrigger({ keyword_filter: words })}
        />

        <PatternOption rule={rule} />
        <AllowedWords rule={rule} limit={MAX_ALLOWED_WORDS} />
      </>
    )
  );
};

/** What's in the card of a rule. */
export const RuleSteps = ({ rule }: RuleProps) => {
  const isAboutNames = rule.trigger_type === MemberProfile;

  return (
    <div className={styles.steps}>
      <RuleStep number={1} title={intl.string(TRIGGER_TITLES[rule.trigger_type])}>
        {renderTrigger(rule)}
      </RuleStep>

      <StepArrow icon={ArrowSmallDownIcon} />

      <RuleStep number={2} title={intl.string(t.GUILD_AUTOMOD_ACTIONS_HEADER)}>
        <RuleActions rule={rule} />
      </RuleStep>

      <StepArrow icon={XSmallIcon} />

      <RuleStep
        number={3}
        title={intl.string(isAboutNames ? t.GUILD_AUTOMOD_ROLES_EXEMPTION_HEADER : t.GUILD_AUTOMOD_EXEMPTION_HEADER)}
      >
        <ExemptionPicker rule={rule} hasOnlyRoles={isAboutNames} />
      </RuleStep>
    </div>
  );
};

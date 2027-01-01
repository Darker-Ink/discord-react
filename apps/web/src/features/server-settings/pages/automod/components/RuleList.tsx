import { intl, t } from '@discord/i18n';
import { CirclePlusIcon, Clickable, Text } from 'discord-mana';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { openRule, useRuleEditor } from '@/features/server-settings/pages/automod/lib/ruleEditor';
import {
  createRule,
  RULE_TYPES,
  type AutoModRule,
  type RuleType,
} from '@/features/server-settings/pages/automod/lib/ruleTypes';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { RuleCard } from './RuleCard';
import styles from './RuleList.module.css';

interface RuleListProps {
  type: RuleType;
  rules: AutoModRule[];
}

/** The rules of one kind, with a way to add more while there can be more. */
export const RuleList = ({ type, rules }: RuleListProps) => {
  const guild = useOpenGuild();
  const user = useCurrentUser();
  const { rule: openedRule } = useRuleEditor();
  const { name, limit } = RULE_TYPES[type];

  const newRule = createRule(guild, type, user?.id ?? '', rules.length);

  if (rules.length === 0) {
    return <RuleCard rule={newRule} />;
  }

  const renderNewRule = () => {
    if (openedRule?.id === newRule.id) {
      return (
        <div className={styles.new}>
          <RuleCard rule={newRule} />
        </div>
      );
    }

    return (
      !openedRule && (
        <Clickable className={styles.add} onClick={() => openRule(newRule)}>
          <CirclePlusIcon className={styles.plus} size="custom" width={20} height={20} color="currentColor" />

          <Text variant="body-md/semibold" color="text-link">
            {intl.format(t.GUILD_AUTOMOD_ADD_ADDITIONAL_RULE, { ruleName: intl.string(name) })}
          </Text>
        </Clickable>
      )
    );
  };

  return (
    <>
      {rules.map((rule) => (
        <RuleCard key={rule.id} rule={rule} />
      ))}

      {rules.length < limit && renderNewRule()}
    </>
  );
};

import { intl, t } from '@discord/i18n';
import { AutoModerationActionType, type APIAutoModerationAction } from 'discord-api-types/v10';
import { Text } from 'discord-mana';
import { findAction, getActionInfo, getDurationName } from '@/features/server-settings/pages/automod/lib/actionInfo';
import { RULE_TYPES, type AutoModRule, type RuleType } from '@/features/server-settings/pages/automod/lib/ruleTypes';
import { useChannel } from '@/shared/hooks/useEntities';
import styles from './ActionPills.module.css';

interface ActionPillProps {
  type: AutoModerationActionType;
  ruleType: RuleType;

  /** Missing for what a rule could do. */
  action?: APIAutoModerationAction;
}

const ActionPill = ({ type, ruleType, action }: ActionPillProps) => {
  const channel = useChannel(action?.metadata?.channel_id);
  const { icon: Icon, name } = getActionInfo(type, ruleType);

  const getDetail = () => {
    if (type === AutoModerationActionType.SendAlertMessage && channel) {
      return intl.format(t.GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_DISPLAY_HELPER, { channelName: channel.name ?? '' });
    }

    const duration = type === AutoModerationActionType.Timeout && action && getDurationName(action);

    return duration && intl.format(t.GUILD_AUTOMOD_ACTIONS_USER_DISABLE_COMMUNICATION_DISPLAY_HELPER, { duration });
  };

  const detail = getDetail();

  return (
    <div className={styles.pill}>
      <div className={styles.icon}>
        <Icon size="custom" width={14} height={14} color="currentColor" />
      </div>

      <Text className={styles.name} variant="body-xs/medium" color="interactive-text-default">
        {name}

        {detail && (
          <Text className={styles.detail} tag="span" variant="body-xs/medium" color="text-muted">
            {detail}
          </Text>
        )}
      </Text>
    </div>
  );
};

interface ActionPillsProps {
  ruleType: RuleType;

  /** Without one, it's everything that a rule like this could do. */
  rule?: AutoModRule;
}

export const ActionPills = ({ ruleType, rule }: ActionPillsProps) => {
  const types = RULE_TYPES[ruleType].actions.filter((type) => !rule || findAction(rule, type));

  return (
    types.length > 0 && (
      <div className={styles.pills}>
        {types.map((type) => (
          <ActionPill key={type} type={type} ruleType={ruleType} action={rule && findAction(rule, type)} />
        ))}
      </div>
    )
  );
};

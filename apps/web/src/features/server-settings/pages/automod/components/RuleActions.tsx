import { Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  AutoModerationActionType,
  AutoModerationRuleTriggerType,
  ChannelType,
  type APIAutoModerationAction,
} from 'discord-api-types/v10';
import { Clickable, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { useServerChannels } from '@/features/server-settings/pages/integrations/hooks/useServerChannels';
import { findAction, getActionInfo, getDurationName } from '@/features/server-settings/pages/automod/lib/actionInfo';
import { RULE_TYPES, type AutoModRule } from '@/features/server-settings/pages/automod/lib/ruleTypes';
import { setUpAction, toggleAction } from '@/features/server-settings/pages/automod/lib/toggleAction';
import { useChannel } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { CheckboxRow } from './RuleOption';
import styles from './RuleActions.module.css';

interface ActionDetailProps {
  rule: AutoModRule;
  action: APIAutoModerationAction;

  /** Missing when the user can't change it. */
  onEdit?: () => void;
}

const getTimeoutText = (rule: AutoModRule, duration: string) => {
  const isAboutMentions = rule.trigger_type === AutoModerationRuleTriggerType.MentionSpam;

  return intl.format(
    isAboutMentions
      ? t.GUILD_AUTOMOD_ACTIONS_TIMEOUT_EDIT_HELPER_MENTION_SPAM
      : t.GUILD_AUTOMOD_ACTIONS_TIMEOUT_EDIT_HELPER,
    { friendlyDurationString: duration },
  );
};

/** What was chosen for an action, with a link to change it. */
const ActionDetail = ({ rule, action, onEdit }: ActionDetailProps) => {
  const channel = useChannel(action.metadata?.channel_id);

  const render = (text: ReactNode, link: string, color: 'text-muted' | 'interactive-text-default' = 'text-muted') => (
    <Text variant="body-xs/medium" color={color}>
      {text}

      {onEdit && (
        <Clickable className={styles.edit} tag="span" role="link" onClick={onEdit}>
          {link}
        </Clickable>
      )}
    </Text>
  );

  switch (action.type) {
    case AutoModerationActionType.BlockMessage:
      return render(
        intl.string(t.GUILD_AUTOMOD_ACTIONS_BLOCK_MESSAGE_CUSTOM_MESSAGE_HELPER),
        intl.string(t.GUILD_AUTOMOD_ACTIONS_BLOCK_MESSAGE_CUSTOM_MESSAGE_CTA),
      );

    case AutoModerationActionType.SendAlertMessage:
      return render(
        channel &&
          intl.format(t.GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_EDIT_HELPER, { channelName: channel.name ?? '' }),
        intl.string(t.EDIT_CHANNEL),
      );

    case AutoModerationActionType.Timeout: {
      const duration = getDurationName(action);

      return render(
        duration && getTimeoutText(rule, duration),
        intl.string(t.GUILD_AUTOMOD_ACTIONS_TIMEOUT_UPDATE_DURATION),
        'interactive-text-default',
      );
    }

    default:
      return null;
  }
};

const ALERT_CHANNEL_TYPES: ReadonlySet<ChannelType> = new Set([ChannelType.GuildText, ChannelType.GuildAnnouncement]);

/** What happens when a rule applies. */
export const RuleActions = ({ rule }: { rule: AutoModRule }) => {
  const channels = useServerChannels(rule.guild_id).filter(({ type }) => ALERT_CHANNEL_TYPES.has(type));
  const canTimeOut = useGuildPermissions(rule.guild_id).can(Permissions.ModerateMembers);

  return RULE_TYPES[rule.trigger_type].actions.map((type) => {
    const action = findAction(rule, type);
    const isLocked = type === AutoModerationActionType.Timeout && !canTimeOut;
    const { icon, name, description } = getActionInfo(type, rule.trigger_type);

    return (
      <CheckboxRow
        key={type}
        icon={icon}
        title={name}
        description={description}
        isChecked={action !== undefined}
        isDisabled={isLocked || type === AutoModerationActionType.BlockMemberInteraction}
        tooltip={isLocked ? intl.format(t.GUILD_AUTOMOD_MISSING_TIMEOUT_PERMISSIONS, {}) : null}
        onToggle={() => toggleAction(rule, type, channels)}
      >
        {action && (
          <ActionDetail
            rule={rule}
            action={action}
            onEdit={isLocked ? undefined : () => setUpAction(rule, type, channels)}
          />
        )}
      </CheckboxRow>
    );
  });
};

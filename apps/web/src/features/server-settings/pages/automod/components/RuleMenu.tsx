import { getErrorMessage } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AutoModerationRuleTriggerType } from 'discord-api-types/v10';
import { Menu, MenuGroup, MenuItem, showToast } from 'discord-mana';
import { moderationModals } from '@/features/moderation';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { closeRule, openRule, useRuleEditor } from '@/features/server-settings/pages/automod/lib/ruleEditor';
import { dropRule } from '@/features/server-settings/pages/automod/lib/rules';
import {
  isCommunity,
  isDefaultRule,
  isNewRule,
  type AutoModRule,
} from '@/features/server-settings/pages/automod/lib/ruleTypes';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import { client } from '@/shared/lib/client';

interface RuleMenuProps {
  rule: AutoModRule;
  onClose: () => void;
}

const remove = async (rule: AutoModRule) => {
  try {
    await client.autoMod.deleteRule(rule.guild_id, rule.id);
    closeRule();
    dropRule(rule);
  } catch (error) {
    showToast({ text: getErrorMessage(error) ?? intl.string(t.ERROR_OCCURRED_TRY_AGAIN), variant: 'critical' });
  }
};

export const RuleMenu = ({ rule, onClose }: RuleMenuProps) => {
  const guild = useOpenGuild();
  const { rule: openedRule } = useRuleEditor();
  const copyIdItem = useCopyIdItem(intl.string(t.COPY_ID_AUTOMOD_RULE), rule.id);

  const isNeeded = isCommunity(guild) && rule.trigger_type === AutoModerationRuleTriggerType.MentionSpam;

  const askToRemove = () => {
    if (isNeeded) {
      void moderationModals.cannotRemoveAutomodRule.open({ reason: 'community' });
    } else if (isDefaultRule(rule)) {
      void moderationModals.cannotRemoveAutomodRule.open({ reason: 'default' });
    } else {
      // It closes without waiting.
      void moderationModals.removeAutomodRule.open({ ruleName: rule.name, onConfirm: () => void remove(rule) });
    }
  };

  return (
    <Menu navId="automod-rule-context" aria-label={intl.string(t.GUILD_AUTOMOD_RULE_CONTEXT_MENU)} onClose={onClose}>
      <MenuGroup>
        <MenuItem
          id="edit-automod-rule"
          label={intl.string(t.GUILD_AUTOMOD_EDIT_RULE)}
          disabled={openedRule !== null}
          action={() => openRule(rule)}
        />

        {!isNewRule(rule) && (
          <MenuItem id="delete-automod-rule" label={intl.string(t.GUILD_AUTOMOD_DELETE_RULE)} action={askToRemove} />
        )}
      </MenuGroup>

      <MenuGroup>{!isNewRule(rule) && copyIdItem}</MenuGroup>
    </Menu>
  );
};

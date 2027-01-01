import type {
  APIAutoModerationRule,
  RESTPatchAPIAutoModerationRuleJSONBody,
  RESTPostAPIAutoModerationRuleJSONBody,
} from 'discord-api-types/v10';
import { Routes, type AutomodAlertAction } from '@core/constants';
import type { ActionContext } from './context';

/** The rules that Discord checks messages and names with. */
export const createAutoModActions = ({ rest }: ActionContext) => ({
  getRules: (guildId: string) => rest.get<APIAutoModerationRule[]>(Routes.autoMod.rules(guildId)),

  /** Tries the rule's patterns without saving it. */
  validateRule: (guildId: string, rule: Partial<RESTPostAPIAutoModerationRuleJSONBody>) => {
    return rest.post(Routes.autoMod.validateRule(guildId), { body: rule });
  },

  createRule: (guildId: string, rule: RESTPostAPIAutoModerationRuleJSONBody) => {
    return rest.post<APIAutoModerationRule>(Routes.autoMod.rules(guildId), { body: rule });
  },

  updateRule: (guildId: string, ruleId: string, changes: RESTPatchAPIAutoModerationRuleJSONBody) => {
    return rest.patch<APIAutoModerationRule>(Routes.autoMod.rule(guildId, ruleId), { body: changes });
  },

  deleteRule: (guildId: string, ruleId: string) => rest.delete(Routes.autoMod.rule(guildId, ruleId)),

  runAlertAction: (guildId: string, channelId: string, messageId: string, action: AutomodAlertAction) => {
    return rest.post(Routes.autoMod.alertAction(guildId), {
      body: { channel_id: channelId, message_id: messageId, alert_action_type: action },
    });
  },
});

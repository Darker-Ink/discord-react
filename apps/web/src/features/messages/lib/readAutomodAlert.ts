import { MessageType, type Message } from '@discord/core';

/** About a message or a name. Alerts about raids are another kind. */
export const isAutomodAlert = ({ type, embeds: [embed] }: Message) => {
  return type === MessageType.AutoModerationAction && String(embed?.type) === 'auto_moderation_message';
};

/** Something that a moderator did with the alert. */
export interface AlertActionRecord {
  /** One of `AutomodAlertAction`. */
  type: number;

  actorId: string;
  time: string;
}

const readActions = (json: string | undefined): AlertActionRecord[] => {
  if (!json) {
    return [];
  }

  try {
    const { actions = {} } = JSON.parse(json) as { actions?: Record<string, { actor: string; ts: string }> };

    return Object.entries(actions).map(([type, { actor, ts }]) => ({ type: Number(type), actorId: actor, time: ts }));
  } catch {
    return [];
  }
};

/** What an alert of AutoMod says about the message or the name that it found. Discord puts that in the embed's fields. */
export const readAutomodAlert = ({ embeds: [embed] }: Message) => {
  const fields = Object.fromEntries(embed?.fields?.map(({ name, value }) => [name, value]) ?? []);

  return {
    content: embed?.description ?? '',
    channelId: fields.channel_id,
    ruleName: fields.rule_name,
    keyword: fields.keyword,
    matchedContent: fields.keyword_matched_content,
    reason: fields.decision_reason,
    isBlocked: fields.decision_outcome === 'blocked',

    /** It's only still there when it wasn't blocked. */
    messageId: fields.flagged_message_id,

    timeoutDuration: Number(fields.timeout_duration),
    appName: fields.application_name,

    /** Which of someone's names it was. */
    nameKind: fields.quarantine_user,

    nameAction: fields.quarantine_user_action,
    nameUpdate: fields.block_profile_update_type,
    nameEvent: fields.quarantine_event,

    voiceStatusOutcome: fields.voice_channel_status_outcome,
    actions: readActions(fields.alert_actions_execution),
  };
};

export type AutomodAlertInfo = ReturnType<typeof readAutomodAlert>;

import { AutoModerationActionType, type APIAutoModerationAction } from 'discord-api-types/v10';
import { moderationModals } from '@/features/moderation';
import type { Channel } from '@discord/core';
import { findAction } from './actionInfo';
import { createAction } from './actions';
import { changeRule } from './ruleEditor';
import type { AutoModRule } from './ruleTypes';

const putAction = ({ actions }: AutoModRule, action: APIAutoModerationAction) => [
  ...actions.filter(({ type }) => type !== action.type),
  action,
];

/** Opens the modal with what there is to choose. Actions without one are only turned on. */
export const setUpAction = (rule: AutoModRule, type: AutoModerationActionType, channels: Channel[]) => {
  const action = findAction(rule, type);

  const save = (metadata: APIAutoModerationAction['metadata'], changes: Partial<AutoModRule> = {}) => {
    changeRule({ ...changes, actions: putAction(rule, { type, metadata }) });
  };

  switch (type) {
    case AutoModerationActionType.BlockMessage:
      void moderationModals.editAutomodMessage.open({
        initialMessage: action?.metadata?.custom_message ?? '',
        onSave: (message: string) => save({ custom_message: message }),
      });

      break;

    case AutoModerationActionType.SendAlertMessage:
      void moderationModals.editAutomodAlert.open({
        channels,
        initialChannelId: action?.metadata?.channel_id,

        // What's said about the alerts there isn't checked itself.
        onSave: (channelId: string) => {
          save({ channel_id: channelId }, { exempt_channels: [...new Set([...rule.exempt_channels, channelId])] });
        },
      });

      break;

    case AutoModerationActionType.Timeout:
      void moderationModals.editAutomodTimeout.open({
        initialSeconds: action?.metadata?.duration_seconds,
        onSave: (seconds: number) => save({ duration_seconds: seconds }),
      });

      break;

    default:
      save(createAction(type).metadata);
  }
};

export const toggleAction = (rule: AutoModRule, type: AutoModerationActionType, channels: Channel[]) => {
  if (findAction(rule, type)) {
    changeRule({ actions: rule.actions.filter((action) => action.type !== type) });
  } else {
    setUpAction(rule, type, channels);
  }
};

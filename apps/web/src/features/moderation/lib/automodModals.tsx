import { intl, t } from '@discord/i18n';
import { defineAlert, defineConfirm, defineModal } from '@/features/modals';

interface RuleProps {
  ruleName: string;
  onConfirm: () => unknown;
}

export const automodModals = {
  editAutomodMessage: defineModal(() => {
    return import('@/features/moderation/components/AutomodMessageModal').then((module) => module.AutomodMessageModal);
  }),

  editAutomodAlert: defineModal(() => {
    return import('@/features/moderation/components/AutomodAlertModal').then((module) => module.AutomodAlertModal);
  }),

  editAutomodTimeout: defineModal(() => {
    return import('@/features/moderation/components/AutomodTimeoutModal').then((module) => module.AutomodTimeoutModal);
  }),

  discardAutomodChanges: defineConfirm(({ ruleName, onConfirm }: RuleProps) => ({
    title: intl.string(t.GUILD_AUTOMOD_WARNING_UNSAVED_CHANGES_TITLE),
    subtitle: intl.formatToPlainString(t.GUILD_AUTOMOD_WARNING_UNSAVED_CHANGES_DESCRIPTION, { ruleName }),
    confirmText: intl.string(t.CONFIRM),
    onConfirm,
  })),

  removeAutomodRule: defineConfirm(({ ruleName, onConfirm }: RuleProps) => ({
    title: intl.string(t.GUILD_AUTOMOD_REMOVE_RULE_CONFIRM_TITLE),
    subtitle: intl.formatToPlainString(t.GUILD_AUTOMOD_REMOVE_RULE_CONFIRM_DESCRIPTION, { ruleName }),
    confirmText: intl.string(t.CONFIRM),
    onConfirm,
  })),

  cannotRemoveAutomodRule: defineAlert(({ reason }: { reason: 'community' | 'default' }) => ({
    isButtonFocused: false,
    title: intl.string(t.GUILD_AUTOMOD_RULE_DELETE_ERROR_CONFIRM_MODAL_HEADER),

    subtitle: intl.string(
      reason === 'community'
        ? t.GUILD_AUTOMOD_RULE_DELETE_ERROR_CONFIRM_MODAL_BODY
        : t.GUILD_AUTOMOD_RULE_DELETE_ERROR_DEFAULT_RULE,
    ),
  })),

  removeMentionRaidRestrictions: defineConfirm(({ onConfirm }: Pick<RuleProps, 'onConfirm'>) => ({
    title: intl.string(t.GUILD_AUTOMOD_REMOVE_MENTION_RAID_MODAL_TITLE),
    subtitle: intl.string(t.GUILD_AUTOMOD_REMOVE_MENTION_RAID_MODAL_BODY),
    confirmText: intl.string(t.CONFIRM),
    onConfirm,
  })),
};

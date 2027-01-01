import { intl, t } from '@discord/i18n';
import { focusEditor } from '@/features/composer/lib/openEditors';
import { defineConfirm } from '@/features/modals';

interface ReplaceTextProps {
  channelId: string;
  onConfirm: () => void;
}

export const commandConfirms = {
  replaceText: defineConfirm(({ channelId, onConfirm }: ReplaceTextProps) => ({
    title: intl.string(t.APPLICATION_COMMAND_MENTION_CONFIRM_HEADER),
    subtitle: intl.string(t.APPLICATION_COMMAND_MENTION_CONFIRM_BODY),
    confirmText: intl.string(t.CLEAR),
    onConfirm,
    onCloseCallback: () => focusEditor(channelId),
  })),
};

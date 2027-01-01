import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Badge } from 'discord-mana';
import { category, custom } from '@/features/settings/lib/nodes/define';
import { TypingIndicatorEditor } from '@/features/typing-indicator';
import { helpArticle } from '@/shared/lib/helpArticle';

export const typingIndicatorCategory = category({
  key: 'appearance_typing_indicator_category',
  title: t.CUSTOM_TYPING_INDICATOR_TITLE,

  useDescription: () =>
    intl.format(t.CUSTOM_TYPING_INDICATOR_DESCRIPTION, {
      helpCenterUrl: helpArticle(HelpArticle.CustomTypingIndicator),
    }),

  useBadge: () => <Badge type="beta" variant="primary" />,

  items: [
    custom({
      key: 'appearance_typing_indicator',

      getSearchTerms: () => [
        intl.string(t.CUSTOM_TYPING_INDICATOR_EMOJIS),
        intl.string(t.CUSTOM_TYPING_INDICATOR_ANIMATION),
        intl.string(t.CUSTOM_TYPING_INDICATOR_TYPING_TEXT_LABEL),
      ],

      Component: TypingIndicatorEditor,
    }),
  ],
});

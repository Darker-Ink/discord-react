import { HelpArticle, SpoilerRendering } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Anchor } from 'discord-mana';
import { category, fieldSet, link, related, select, toggle } from '@/features/settings/lib/nodes/define';
import { openSettings } from '@/features/settings/lib/openSettings';
import { accountSetting } from '@/features/settings/lib/values';
import { helpArticle } from '@/shared/lib/helpArticle';

const isCompact = accountSetting('messageDisplayCompact');
const compactAvatars = accountSetting('displayCompactAvatars');

const inlineMedia = fieldSet({
  key: 'chat_inline_media_field_set',
  title: t.INLINE_MEDIA_TITLE,
  items: [
    toggle({ key: 'chat_inline_media_links', title: t.INLINE_EMBED_MEDIA, ...accountSetting('inlineEmbedMedia') }),
    toggle({
      key: 'chat_inline_media_uploads',
      title: t.INLINE_ATTACHMENT_MEDIA,
      ...accountSetting('inlineAttachmentMedia'),
    }),
  ],
});

const spoilers = select({
  key: 'chat_spoilers_show_spoilers',
  title: t.SHOW_SPOILER_CONTENT,
  ...accountSetting('renderSpoilers'),

  useOptions: () => [
    { id: SpoilerRendering.OnClick, value: SpoilerRendering.OnClick, label: intl.string(t.SHOW_SPOILER_ON_CLICK) },
    { id: SpoilerRendering.Always, value: SpoilerRendering.Always, label: intl.string(t.SHOW_SPOILER_ALWAYS) },
    {
      id: SpoilerRendering.IfModerator,
      value: SpoilerRendering.IfModerator,
      label: intl.string(t.SHOW_SPOILER_ON_SERVERS_I_MOD),
    },
  ],
});

const openMessageDisplay = () => openSettings('appearance_message_display_mode');

/** They always show in the other message display. */
const userAvatars = toggle({
  key: 'appearance_display_compact_avatars',
  title: t.SHOW_COMPACT_AVATARS_TITLE,

  useDescription: () =>
    isCompact.useValue()
      ? undefined
      : intl.format(t.SHOW_COMPACT_AVATARS_SUBTITLE, {
          a11yHook: (text, key) => (
            <Anchor key={key} onClick={openMessageDisplay}>
              {text}
            </Anchor>
          ),
        }),

  useIsDisabled: () => !isCompact.useValue(),

  useValue: () => {
    const hasAvatars = compactAvatars.useValue();

    return !isCompact.useValue() || hasAvatars;
  },

  setValue: compactAvatars.setValue,
});

const favorites = toggle({
  key: 'chat_favorites_toggle',
  title: t.FAVORITES_GUILD_SETTINGS_TOGGLE_TITLE,

  useDescription: () =>
    intl.format(t.FAVORITES_GUILD_SETTINGS_TOGGLE_SUBTITLE, {
      helpCenterLink: helpArticle(HelpArticle.FavoritesServer),
    }),

  useBadge: () => 'beta',
  ...accountSetting('showFavoritesServer'),
});

export const messagesCategory = category({
  key: 'appearance_messages_category',
  title: t.MESSAGES,
  getSearchTerms: () => [intl.string(t.CHAT)],
  items: [
    inlineMedia,
    toggle({ key: 'chat_embeds_render_embeds', title: t.RENDER_EMBEDS_TITLE, ...accountSetting('renderEmbeds') }),
    toggle({
      key: 'chat_emoji_render_reactions',
      title: t.RENDER_REACTIONS_TITLE,
      ...accountSetting('renderReactions'),
    }),
    spoilers,
    toggle({
      key: 'chat_threads_split_view',
      title: t.USE_THREADS_SIDEBAR_DESCRIPTION,
      ...accountSetting('useThreadSidebar'),
    }),
    userAvatars,
    favorites,
    related({
      key: 'appearance_chat_related_settings',
      items: [
        link({
          key: 'appearance_chat_accessibility_navigator',
          to: 'accessibility_panel',
          description: t.USER_SETTINGS_DISPLAY_CHAT_ACCESSIBILITY_NAVIGATOR,
        }),
      ],
    }),
  ],
});

import type { ComponentType, Context, ReactNode } from 'react';
import { createTextHook } from '@discord/i18n';
import {
  AutocompleteI18nContext,
  ChatInputI18nContext,
  CommandsI18nContext,
  EmbedI18nContext,
  EmojiPickerI18nContext,
  ForumPostI18nContext,
  GuildProfileI18nContext,
  LinkEmbedI18nContext,
  MemberListI18nContext,
  MessageI18nContext,
  PermissionsI18nContext,
  PollI18nContext,
  RolesI18nContext,
  SystemMessageI18nContext,
  UserProfileI18nContext,
  MediaContextProvider,
} from 'discord-mana';
import { useEmojiKeywords } from '@/features/language/hooks/useEmojiKeywords';
import { createAutocompleteText } from '@/features/language/lib/mana/autocomplete';
import { createChatInputText } from '@/features/language/lib/mana/chatInput';
import { createCommandsText } from '@/features/language/lib/mana/commands';
import { createMessageText } from '@/features/language/lib/mana/message';
import { createPollText } from '@/features/language/lib/mana/poll';
import { createEmbedText } from '@/features/language/lib/mana/embed';
import { createLinkEmbedText } from '@/features/language/lib/mana/linkEmbed';
import { createPermissionsText } from '@/features/language/lib/mana/permissions';
import { createRolesText } from '@/features/language/lib/mana/roles';
import { createForumPostText } from '@/features/language/lib/mana/forumPost';
import { createGuildProfileText } from '@/features/language/lib/mana/guildProfile';
import { createUserProfileText } from '@/features/language/lib/mana/userProfile';
import { createSystemMessageText } from '@/features/language/lib/mana/systemMessage';
import { createMemberListText } from '@/features/language/lib/mana/memberList';
import { createEmojiPickerText } from '@/features/language/lib/mana/emojiPicker';
import { createMediaText } from '@/features/language/lib/mana/media';

interface ManaLanguageProps {
  children: ReactNode;
}

/** Fills one of discord-mana's contexts with text in the current language. */
const provideText = <Text,>(TextContext: Context<Text>, createText: () => Text) => {
  const useText = createTextHook(createText);

  const TextProvider = ({ children }: ManaLanguageProps) => (
    <TextContext.Provider value={useText()}>{children}</TextContext.Provider>
  );

  return TextProvider;
};

const useMediaText = createTextHook(createMediaText);

const PROVIDERS: ComponentType<ManaLanguageProps>[] = [
  provideText(MessageI18nContext, createMessageText),
  provideText(PollI18nContext, createPollText),
  provideText(EmbedI18nContext, createEmbedText),
  provideText(LinkEmbedI18nContext, createLinkEmbedText),
  provideText(RolesI18nContext, createRolesText),
  provideText(PermissionsI18nContext, createPermissionsText),
  provideText(ForumPostI18nContext, createForumPostText),
  provideText(GuildProfileI18nContext, createGuildProfileText),
  provideText(UserProfileI18nContext, createUserProfileText),
  provideText(SystemMessageI18nContext, createSystemMessageText),
  provideText(MemberListI18nContext, createMemberListText),
  provideText(EmojiPickerI18nContext, createEmojiPickerText),
  provideText(ChatInputI18nContext, createChatInputText),
  provideText(AutocompleteI18nContext, createAutocompleteText),
  provideText(CommandsI18nContext, createCommandsText),
];

/** Gives discord-mana its text in the language of the client. */
export const ManaLanguage = ({ children }: ManaLanguageProps) => {
  useEmojiKeywords();

  return (
    <MediaContextProvider i18n={useMediaText()}>
      {PROVIDERS.reduce<ReactNode>(
        (content, TextProvider) => (
          <TextProvider>{content}</TextProvider>
        ),
        children,
      )}
    </MediaContextProvider>
  );
};

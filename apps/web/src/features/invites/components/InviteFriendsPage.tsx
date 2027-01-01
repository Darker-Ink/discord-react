import { intl, t } from '@discord-react/intl';
import { useMemo, useState, type ReactNode } from 'react';
import { CircleErrorIcon, Heading, Modal, SearchBar, Text, type ModalProps, type ModalRenderProps } from 'discord-mana';
import { isVocal, type ChannelSummary } from '@/shared/lib/channels';
import { isHub, type InvitingGuild } from '@/features/invites/lib/inviteText';
import { getSections, getSuggestionId, type InviteSuggestion } from '@/features/invites/lib/suggestions';
import { InviteDestination } from './InviteDestination';
import { InviteRow } from './InviteRow';
import { InviteSectionHeading } from './InviteSectionHeading';
import styles from './InviteFriendsPage.module.css';

const ROW_HEIGHT = 48;
const EMPTY_HEIGHT = 200;
const HEADING_HEIGHT = 24;
const HEADING_GAP = 12;

interface InviteFriendsPageProps extends ModalRenderProps {
  guild: InvitingGuild;
  channel?: ChannelSummary;
  title: string;
  suggestions: InviteSuggestion[];

  /** There's a link to send. */
  canSend: boolean;

  sentIds: ReadonlySet<string>;
  onSend: (suggestion: InviteSuggestion) => Promise<void>;

  /** The link is still being made. */
  isLoading: boolean;

  isPrivate: boolean;
  linkField: ReactNode;
}

/** Friends to send the link to, with a search. */
export const InviteFriendsPage = ({
  guild,
  channel,
  title,
  suggestions,
  canSend,
  sentIds,
  onSend,
  isLoading,
  isPrivate,
  linkField,
  ...props
}: InviteFriendsPageProps) => {
  const isVoiceChannel = channel !== undefined && isVocal(channel.type);
  const [query, setQuery] = useState('');
  const [closedTitles, setClosedTitles] = useState<string[]>([]);

  const sections = useMemo(() => getSections(suggestions, query, isVoiceChannel), [suggestions, query, isVoiceChannel]);

  // Searching looks through everything, also what was closed.
  const isOpen = (sectionTitle: string | null) => {
    return query !== '' || sectionTitle === null || !closedTitles.includes(sectionTitle);
  };

  const toggle = (sectionTitle: string) => {
    setClosedTitles((current) =>
      current.includes(sectionTitle) ? current.filter((closed) => closed !== sectionTitle) : [...current, sectionTitle],
    );
  };

  const isEmpty = sections.every((section) => section.suggestions.length === 0);

  const message: ModalProps['listProps'] = {
    sections: [1],
    sectionHeight: 0,
    rowHeight: EMPTY_HEIGHT,

    renderRow: () => (
      <div key="message" className={styles.empty}>
        <Heading variant="heading-lg/semibold" color="text-muted">
          {isEmpty ? intl.string(t.INVITE_FRIEND_MODAL_NO_RESULTS) : 'Fetching your friends list...'}
        </Heading>
      </div>
    ),
  };

  const list: ModalProps['listProps'] = {
    innerRole: 'list',
    sections: sections.map((section) => section.suggestions.length),

    sectionHeight: (index) => {
      if (sections[index].title === null) {
        return 0;
      }

      return index === 0 ? HEADING_HEIGHT : HEADING_HEIGHT + HEADING_GAP;
    },

    rowHeight: (index) => (isOpen(sections[index].title) ? ROW_HEIGHT : 0),

    renderSection: ({ section }) => {
      const sectionTitle = sections[section].title;

      return (
        sectionTitle && (
          <InviteSectionHeading
            key={sectionTitle}
            title={sectionTitle}
            isOpen={isOpen(sectionTitle)}
            isBelowRows={section > 0}
            onToggle={() => toggle(sectionTitle)}
          />
        )
      );
    },

    renderRow: ({ section, row }) => {
      if (!isOpen(sections[section].title)) {
        return null;
      }

      const suggestion = sections[section].suggestions[row];
      const id = getSuggestionId(suggestion);

      return (
        <InviteRow
          key={id}
          suggestion={suggestion}
          isMember={!isVoiceChannel && suggestion.type === 'user' && suggestion.isMember === true}
          isSent={sentIds.has(id)}
          isDisabled={!canSend}
          onInvite={() => onSend(suggestion)}
        />
      );
    },
  };

  return (
    <Modal
      {...props}
      title={title}
      subtitle={<InviteDestination guild={guild} channel={channel} />}
      input={
        <>
          <SearchBar
            placeholder={intl.string(t.INVITE_SEARCH_FOR_FRIENDS)}
            query={query}
            onChange={setQuery}
            onClear={() => setQuery('')}
          />

          {isPrivate && !isHub(guild) && (
            <div className={styles.warning}>
              <CircleErrorIcon className={styles.warningIcon} size="custom" color="currentColor" />

              <Text variant="body-xs/normal">
                This channel is private, only select members and roles can view this channel.
              </Text>
            </div>
          )}
        </>
      }
      listProps={isLoading || isEmpty ? message : list}
      preview={linkField}
    />
  );
};

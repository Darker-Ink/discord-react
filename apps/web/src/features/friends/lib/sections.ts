import { intl, t } from '@discord-react/intl';
import type { PeopleTab } from '@/features/friends/hooks/usePeople';
import { isIncoming, type Person } from './people';

export interface PeopleSection {
  id: 'online' | 'all' | 'received' | 'sent' | 'suggestions';
  title: string;
  people: Person[];
}

/** The parts of a tab, each with a title. Only the requests have more than one. */
export const getSections = (tab: PeopleTab, people: Person[]): PeopleSection[] => {
  const count = String(people.length);

  switch (tab) {
    case 'online':
      return [{ id: 'online', title: intl.formatToPlainString(t.FRIENDS_ONLINE_HEADER, { online: count }), people }];

    case 'all':
      return [{ id: 'all', title: intl.formatToPlainString(t.FRIENDS_ALL_HEADER, { count }), people }];

    case 'suggestions':
      return [{ id: 'suggestions', title: intl.formatToPlainString(t.FRIENDS_SUGGESTIONS_HEADER, { count }), people }];

    case 'pending': {
      const received = people.filter(isIncoming);
      const sent = people.filter((person) => !isIncoming(person));

      return [
        {
          id: 'received',
          title: intl.formatToPlainString(t.FRIENDS_PENDING_RECEIVED_HEADER, { count: String(received.length) }),
          people: received,
        },
        {
          id: 'sent',
          title: intl.formatToPlainString(t.FRIENDS_PENDING_SENT_HEADER, { count: String(sent.length) }),
          people: sent,
        },
      ];
    }
  }
};

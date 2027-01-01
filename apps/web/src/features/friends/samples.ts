import { RelationshipType } from '@discord/core';
import { sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import { client } from '@/shared/lib/client';
import { friendModals } from './modals';

const { locke, cap } = sampleUsers;

const request = { type: RelationshipType.IncomingRequest, nickname: null };

/** It shows what's in the stores. */
const addRequests = () => {
  client.stores.users.setState(({ users }) => ({ users: { ...users, [locke.id]: locke, [cap.id]: cap } }));

  client.stores.relationships.setState(({ relationships }) => ({
    relationships: {
      ...relationships,
      [locke.id]: { ...request, id: locke.id, is_spam_request: true },
      [cap.id]: { ...request, id: cap.id, user_ignored: true },
    },
  }));
};

export const samples: ModalSamples = {
  title: 'Friends',
  modals: {
    'Other requests': () => {
      addRequests();

      return friendModals.otherRequests.open();
    },
  },
};

import { appModals } from '@/features/apps/modals';
import { readAppLink, readNextPage } from './appLink';
import type { AppRequest, AuthorizeResult } from './types';

const showResult = ({ location, application, guild, isCanceled }: AuthorizeResult) => {
  if (!location) {
    return;
  }

  const page = readNextPage(location);

  if (page?.name === 'authorized') {
    void appModals.authorized.open({ application, guild });
  } else if (page?.name !== 'error') {
    window.open(location, '_blank', 'noreferrer');
  } else if (!isCanceled) {
    void appModals.authorizeFailed.open({ message: page.message });
  }
};

/** Asks the user whether an app may have what it wants, and shows how it went. */
export const openAuthorize = (request: AppRequest) => appModals.authorize.open({ request, onAnswer: showResult });

/** Opens links that add an app in this client. False for other links. */
export const openAppLink = (link: string) => {
  const request = readAppLink(link);

  if (request) {
    void openAuthorize(request);
  }

  return Boolean(request);
};

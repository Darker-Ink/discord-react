import { defineModal } from '@/features/modals';

export const appModals = {
  /** Open it with `openAuthorize`, which shows how it went. */
  authorize: defineModal(() => {
    return import('./components/authorize/AuthorizeModal').then((module) => module.AuthorizeModal);
  }),

  authorized: defineModal(() => {
    return import('./components/authorize/AuthorizedModal').then((module) => module.AuthorizedModal);
  }),

  authorizeFailed: defineModal(() => {
    return import('./components/authorize/AuthorizeFailedModal').then((module) => module.AuthorizeFailedModal);
  }),

  /** Open it with `openReportProfile`, which gets the app first. */
  report: defineModal(() => import('./components/ReportAppModal').then((module) => module.ReportAppModal)),
};

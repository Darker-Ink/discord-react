import { Routes } from '@core/constants';
import type { ActionContext } from './context';

export interface ReportBody {
  /** From the menu. */
  version: string;

  variant: string;
  language: string;

  /** The ids of the steps that the user went through. */
  breadcrumbs: number[];

  /** What was filled in, by the name of each element. */
  elements: Record<string, string | string[]>;

  /** What it's about, like `channel_id` and `message_id`. */
  [id: string]: unknown;
}

/** `name` is what gets reported, like `message` or `user`. */
export const createReportActions = ({ rest }: ActionContext) => ({
  /** The steps of a report. The app knows how it shows them, so it knows the type too. */
  getMenu: <Menu>(name: string, variant?: string) => rest.get<Menu>(Routes.reports.menu(name), { query: { variant } }),

  submit: (name: string, body: ReportBody) => rest.post(Routes.reports.root(name), { body: { name, ...body } }),

  /** Members can flag messages for the moderators. Each flag has its own channel. */
  resolveFlag: (channelId: string) => rest.post(Routes.reports.closeFlag(channelId), { body: {} }),

  reopenFlag: (channelId: string) => rest.put(Routes.reports.reopenFlag(channelId)),
});

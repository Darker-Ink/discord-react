import type { APIAttachment } from 'discord-api-types/v10';
import { Routes } from '@core/constants';
import type { MessageReference } from '@core/types';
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

  /** Tells Discord that its filter for sensitive media was wrong. This sends them the media. */
  reportNotSensitive: (message: MessageReference, media: { id: string; isEmbed?: boolean }[]) => {
    return rest.post(Routes.messages.reportFalsePositive, {
      body: {
        channel_id: message.channel_id,
        message_id: message.id,
        attachment_ids: media.filter(({ isEmbed }) => !isEmbed).map(({ id }) => id),
        embed_ids: media.filter(({ isEmbed }) => isEmbed).map(({ id }) => id),
      },
    });
  },

  /** The same for the user's own upload, which the filter stopped. */
  reportOwnNotSensitive: (message: MessageReference, attachments: Pick<APIAttachment, 'id' | 'filename'>[]) => {
    return rest.post(Routes.messages.reportOwnFalsePositive, {
      body: {
        channel_id: message.channel_id,
        message_id: message.id,
        attachment_ids: attachments.map(({ id }) => id),
        filenames: attachments.map(({ filename }) => filename),
      },
    });
  },

  /** Members can flag messages for the moderators. Each flag has its own channel. */
  resolveFlag: (channelId: string) => rest.post(Routes.reports.closeFlag(channelId), { body: {} }),

  reopenFlag: (channelId: string) => rest.put(Routes.reports.reopenFlag(channelId)),
});

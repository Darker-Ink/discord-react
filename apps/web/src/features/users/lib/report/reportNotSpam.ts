import type { Message } from '@discord-react/core';
import type { APIMessage } from 'discord-mana';
import { loadReportMenu, submitReport } from './reportActions';

/** Discord has its own kind of report for it. Nothing tells the user when it doesn't work. */
const NOT_SPAM_VARIANT = '_first_dm_ham_v1';

/** Helps Discord's spam filter by sending it a message that wasn't spam. */
export const reportNotSpam = async (message: Message) => {
  try {
    const menu = await loadReportMenu('first_dm', NOT_SPAM_VARIANT);

    await submitReport(menu, { name: 'first_dm', message: message as APIMessage }, []);
  } catch {
    // It's only for Discord.
  }
};

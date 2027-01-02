import type { Application } from '@discord/core';
import { hasSocialLayer } from './scopes';

type AppFlags = Partial<Pick<Application, 'flags_new'>> & { flags?: number | string };

const SOCIAL_LAYER_FLAGS = [1n << 10n, 1n << 27n];
const PROMOTED_FLAG = 1n << 29n;
const PARTNER_FLAG = 1n << 30n;
const PARENT_FLAG = 1n << 33n;

/** Xbox and the PlayStation Network are connections too. */
const CONSOLE_APP_IDS: ReadonlySet<string> = new Set([
  '622174530214821906',
  '984193235868065795',
  '1008890872156405890',
]);

export const isConsoleApp = (applicationId: string) => CONSOLE_APP_IDS.has(applicationId);

const hasFlag = ({ flags, flags_new: allFlags }: AppFlags, flag: bigint) => {
  return (BigInt(allFlags ?? flags ?? 0) & flag) === flag;
};

/** Someone pays for it to be shown. */
export const isPromotedApp = (application: AppFlags) => hasFlag(application, PROMOTED_FLAG);

export const isPartnerApp = (application: AppFlags) => hasFlag(application, PARTNER_FLAG);

/** A company that connects several of its games at once. */
export const isParentApp = (application: Application) => hasFlag(application, PARENT_FLAG);

/** Whether it has the user's friends and messages in a game. */
export const usesSocialLayer = (application: AppFlags, scopes: string[]) => {
  return hasSocialLayer(scopes) && SOCIAL_LAYER_FLAGS.some((flag) => hasFlag(application, flag));
};

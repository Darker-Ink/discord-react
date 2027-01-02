/** Bots that stand for a service, like GitHub's. They get a check mark instead of the app tag. */
const OFFICIAL_APPS: ReadonlySet<string> = new Set([
  '426537812993638400',
  '1042836142560645130',
  '296023718839451649',
  '979802510766268446',
  '1031611223235637258',
  '512333785338216465',
]);

export const isOfficialApp = (applicationId: string | undefined) => OFFICIAL_APPS.has(applicationId ?? '');

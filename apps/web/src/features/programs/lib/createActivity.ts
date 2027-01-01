import { ActivityFlags, ActivityType, type Activity, type AppActivity, type Application } from '@discord/core';
import { client } from '@/shared/lib/client';
import { PartyPrivacy, type SentActivity } from './activitySchema';
import { ErrorCode, ProgramError } from './ProgramError';

const PLATFORM = 'desktop';

/** Times that are this many digits shorter than now are in seconds. */
const SHORTER_BY = 2;

const toMilliseconds = (time: number | undefined) => {
  const isInSeconds = time !== undefined && String(Date.now()).length - String(time).length > SHORTER_BY;

  return isInSeconds ? Math.floor(time * 1000) : time;
};

/** With a secret, someone else gets into the party, so it can't be something that everyone sees. */
const checkSecrets = ({ secrets, party, buttons }: SentActivity) => {
  const values = Object.values(secrets ?? {}).filter(Boolean);

  const getProblem = () => {
    if (party?.id && values.includes(party.id)) {
      return 'secrets cannot match the party id';
    }

    if (new Set(values).size < values.length) {
      return 'secrets must be unique';
    }

    return secrets && buttons ? 'secrets cannot currently be sent with buttons' : null;
  };

  const problem = getProblem();

  if (problem) {
    throw new ProgramError(ErrorCode.InvalidActivitySecret, problem);
  }
};

const resolveAssets = async (applicationId: string, assets: NonNullable<SentActivity['assets']>) => {
  const { large_image: large, small_image: small, invite_cover_image: cover, ...rest } = assets;
  const images = [large, small, cover].filter((image) => image !== undefined);
  const resolved = await client.appActivities.resolveImages(applicationId, images);

  const find = (key: string, image: string | undefined) => {
    return image !== undefined && resolved[image] ? { [key]: resolved[image] } : {};
  };

  return {
    ...rest,
    ...find('large_image', large),
    ...find('small_image', small),
    ...find('invite_cover_image', cover),
  };
};

/** What others see of a program, from what it says about itself. */
export const createActivity = async (application: Application, sent: SentActivity): Promise<AppActivity> => {
  const { instance: isInstance, party, secrets, timestamps, assets, buttons, ...rest } = sent;

  checkSecrets(sent);

  const flags = (isInstance ? ActivityFlags.Instance : 0) | (secrets?.join ? ActivityFlags.Join : 0);
  const { privacy = PartyPrivacy.Private, ...shownParty } = party ?? {};

  const activity = {
    ...rest,
    name: sent.name ?? application.name,
    type: sent.type ?? ActivityType.Playing,
    application_id: application.id,
    platform: PLATFORM,
    ...(flags > 0 && { flags }),
    ...(party && { party: shownParty }),
    ...(secrets && { secrets }),
    ...(buttons && { buttons: buttons.map(({ label }) => label) }),
    metadata: buttons ? { button_urls: buttons.map(({ url }) => url) } : {},

    ...(timestamps && {
      timestamps: { ...timestamps, start: toMilliseconds(timestamps.start), end: toMilliseconds(timestamps.end) },
    }),

    ...(assets && { assets: await resolveAssets(application.id, assets) }),
  };

  return { activity: activity as Activity, isPublicParty: privacy === PartyPrivacy.Public };
};

import type { MissingSettings } from '@/features/server-settings/lib/communitySetup';
import { ChangeList } from './ChangeList';

export const CommunitySafetyStep = ({ missing }: { missing: MissingSettings }) => (
  <ChangeList
    changes={[
      {
        isNeeded: missing.verification,
        title: 'Verified email required',
        description:
          'To minimize spam, members of the server must have a verified email before they can send messages. This does not apply to members with roles.',
      },
      {
        isNeeded: missing.contentFilter,
        title: 'Explicit Media Content Filter',
        description:
          'Discord will automatically scan and delete media sent in this server that contain explicit content (excludes age-restricted channels).',
      },
    ]}
  />
);

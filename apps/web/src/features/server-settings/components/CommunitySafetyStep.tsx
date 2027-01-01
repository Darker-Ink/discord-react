import { intl, t } from '@discord-react/intl';
import type { MissingSettings } from '@/features/server-settings/lib/communitySetup';
import { ChangeList } from './ChangeList';

export const CommunitySafetyStep = ({ missing }: { missing: MissingSettings }) => (
  <ChangeList
    changes={[
      {
        isNeeded: missing.verification,
        title: intl.string(t.ENABLE_COMMUNITY_MODAL_VERIFICATION_LEVEL_LABEL),
        description: intl.string(t.ENABLE_COMMUNITY_MODAL_VERIFICATION_LEVEL_HELP),
      },
      {
        isNeeded: missing.contentFilter,
        title: intl.string(t.FORM_LABEL_EXPLICIT_CONTENT_FILTER),
        description: intl.string(t.ENABLE_PUBLIC_MODAL_CONTENT_FILTER_HELP),
      },
    ]}
  />
);

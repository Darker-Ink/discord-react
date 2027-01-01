import { StreamerModeNotice } from '@/features/settings/components/common/StreamerModeNotice';
import { useStreamerMode } from '@/shared/lib/streamerMode';

/** For `useReplacement` of pages that are all about the account. */
export const useStreamerModeNotice = () => (useStreamerMode('hidesPersonalInfo') ? <StreamerModeNotice /> : null);

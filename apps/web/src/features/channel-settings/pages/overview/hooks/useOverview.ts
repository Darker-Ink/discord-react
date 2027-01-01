import { useMemo } from 'react';
import { getFieldErrors } from '@/features/modals';
import { useChannelAccess } from '@/features/channel-settings/hooks/useChannelAccess';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import { getOverviewValues, overviewDraft } from '@/features/channel-settings/pages/overview/lib/overviewValues';

/** What the fields of the page show and change. */
export const useOverview = () => {
  const { channel, guild, parent } = useOpenChannel();
  const { can, canManage, canDelete } = useChannelAccess(channel);
  const saved = useMemo(() => getOverviewValues(channel), [channel]);
  const { error } = overviewDraft.useState();

  return {
    channel,
    guild,
    parent,
    can,
    canManage,

    /** Slow mode isn't for the one who made a thread. */
    canModerate: canDelete,

    values: overviewDraft.useValues(saved),
    hasChanges: overviewDraft.useHasChanges(saved),
    errors: getFieldErrors(error),
    change: overviewDraft.change,
  };
};

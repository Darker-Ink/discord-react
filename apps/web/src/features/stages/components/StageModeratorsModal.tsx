import { intl, t } from '@discord/i18n';
import { useMemo } from 'react';
import { StageIcon, type ModalRenderProps } from 'discord-mana';
import { AudienceForm } from '@/features/channels/components/AudienceForm';
import { STAGE_MODERATOR } from '@/features/channels/lib/permissions';
import { addStageModerators } from '@/features/stages/lib/actions';
import { createAudience, type PickableRole } from '@/shared/components/AudienceModal';
import type { ChannelSummary } from '@/shared/lib/channels';
import type { Person } from '@/shared/lib/names';

interface StageModeratorsModalProps extends ModalRenderProps {
  guild: { id: string; owner_id: string };
  channel: ChannelSummary;
  roles: PickableRole[];
  members: Person[];

  /** Looks up members that aren't loaded yet. */
  onSearchMembers?: (query: string) => void;
}

/** Lets members and roles decide who speaks in a stage channel. */
export const StageModeratorsModal = ({ guild, roles, members, ...props }: StageModeratorsModalProps) => {
  const audience = useMemo(
    () => createAudience({ guild, roles, members, permissions: STAGE_MODERATOR }),
    [guild, roles, members],
  );

  return (
    <AudienceForm
      {...props}
      icon={StageIcon}
      audience={audience}
      description={intl.string(t.CHANNEL_PERMISSIONS_MODERATOR_DESCRIPTION)}
      submitText={intl.string(t.ADD)}
      onSubmit={(selected) => addStageModerators(props.channel, selected)}
    />
  );
};

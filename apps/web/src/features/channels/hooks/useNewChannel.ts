import { intl, t } from '@discord-react/intl';
import { useState } from 'react';
import { APIError, type Channel } from '@discord-react/core';
import { ChannelType, type APIOverwrite } from 'discord-api-types/v10';
import type { MemberOrRole } from '@/shared/components/AudienceModal';
import { formatChannelName, type ChannelSummary } from '@/shared/lib/channels';
import { UserError } from '@/features/modals';
import { canBePrivate as canTypeBePrivate, type CreatableChannelType } from '@/features/channels/lib/channelTypes';
import {
  createPrivateOverwrites,
  createReadOnlyOverwrites,
  createStageModeratorOverwrites,
  getAccessPermissions,
  hasPermission,
  type GuildInfo,
  type OwnMember,
} from '@/features/channels/lib/permissions';
import { client } from '@/shared/lib/client';

const DEFAULT_BITRATE = 64_000;

export interface ChannelToDuplicate extends ChannelSummary {
  type: CreatableChannelType;
  bitrate?: number;
  user_limit?: number;
}

export interface NewChannelOptions {
  guild: GuildInfo;

  /** The one creating it. */
  member: OwnMember;

  initialType?: CreatableChannelType | ChannelType.GuildCategory;
  category?: Pick<ChannelSummary, 'id' | 'name'> | null;
  duplicateOf?: ChannelToDuplicate;
  onCreated?: (channel: Channel) => void;
}

/** What's filled in for a channel that's being created, and what follows from it. */
export const useNewChannel = ({
  guild,
  member,
  initialType = ChannelType.GuildText,
  category,
  duplicateOf,
  onCreated,
}: NewChannelOptions) => {
  const [type, setTypeState] = useState<ChannelType>(duplicateOf?.type ?? initialType);
  const [name, setName] = useState(duplicateOf?.name ?? '');
  const [wantsPrivate, setPrivate] = useState(false);
  const [audience, setAudience] = useState<MemberOrRole[]>([]);

  const isStage = type === ChannelType.GuildStageVoice;
  const canBePrivate = !duplicateOf && canTypeBePrivate(type);
  const isPrivate = canBePrivate && wantsPrivate;

  /** Private channels ask who can see them, stages ask who moderates them. */
  const asksForMembers = !duplicateOf && (isPrivate || isStage);

  /** They'd lock themselves out of a private channel without these. */
  const canMakePrivate = hasPermission(guild, member, getAccessPermissions(type));
  const isValid = name.trim() !== '' && (!isPrivate || canMakePrivate);

  const setType = (next: ChannelType) => {
    setTypeState(next);

    if (next === ChannelType.GuildStageVoice) {
      setPrivate(false);
    }

    setName((current) => formatChannelName(next, current));
  };

  const getOverwrites = (): APIOverwrite[] => {
    if (duplicateOf) {
      return duplicateOf.permission_overwrites ?? [];
    }

    if (isStage) {
      return createStageModeratorOverwrites(audience);
    }

    if (type === ChannelType.GuildAnnouncement) {
      return createReadOnlyOverwrites(guild.id);
    }

    return isPrivate ? createPrivateOverwrites({ guild, type, audience, creator: member }) : [];
  };

  const create = async () => {
    try {
      const channel = await client.channels.create(guild.id, {
        name,
        type,
        parent_id: type === ChannelType.GuildCategory ? undefined : category?.id,
        permission_overwrites: getOverwrites(),
        bitrate: duplicateOf?.bitrate === DEFAULT_BITRATE ? undefined : duplicateOf?.bitrate,
        user_limit: duplicateOf?.user_limit || undefined,
      });

      onCreated?.(channel);
    } catch (error) {
      throw error instanceof APIError ? error : new UserError(intl.string(t.ERROR_OCCURRED_TRY_AGAIN));
    }
  };

  return {
    type,
    setType,
    name,
    setName,
    isPrivate,
    setPrivate,
    canBePrivate,
    canMakePrivate,
    asksForMembers,
    audience,
    setAudience,
    isValid,
    create,
  };
};

export type NewChannelState = ReturnType<typeof useNewChannel>;

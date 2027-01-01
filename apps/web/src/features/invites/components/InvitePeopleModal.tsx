import { useState } from 'react';
import { GuildFeature, PermissionFlagsBits } from 'discord-api-types/v10';
import type { ModalRenderProps } from 'discord-mana';
import { isPrivateChannel, isVocal, type ChannelSummary } from '@/shared/lib/channels';
import { useInviteLink, type KnownInvite } from '@/features/invites/hooks/useInviteLink';
import { useSentInvites } from '@/features/invites/hooks/useSentInvites';
import {
  getInviteText,
  getInviteUrl,
  isHub,
  type InviteTarget,
  type InvitingGuild,
} from '@/features/invites/lib/inviteText';
import type { InviteSuggestion } from '@/features/invites/lib/suggestions';
import { InviteFriendsPage } from './InviteFriendsPage';
import { InviteLinkField } from './InviteLinkField';
import { InviteSettingsPage, type AssignableRole } from './InviteSettingsPage';
import { ShareLinkPage } from './ShareLinkPage';

interface InvitePeopleModalProps extends ModalRenderProps {
  guild: InvitingGuild;

  /** Where people land. */
  channel?: ChannelSummary;

  /** The current user, with what they can do in the channel. */
  member: { id: string; permissions: string };

  /** Friends and recent conversations, the best ones first. */
  suggestions: InviteSuggestion[];

  /** Roles the user can give to new members. */
  assignableRoles?: AssignableRole[];

  /** A stream, an activity or an event in the server. */
  target?: InviteTarget;

  /** The last invite made for the channel. */
  invite?: KnownInvite;

  /** Opens the list of invites in the server's settings. */
  onViewInvites?: () => void;

  /** Opens the settings of the link first. */
  startsWithSettings?: boolean;
}

/** Sends people a link to the server, or to something in it. */
export const InvitePeopleModal = ({
  guild,
  channel,
  member,
  suggestions,
  assignableRoles = [],
  target,
  invite,
  onViewInvites,
  startsWithSettings = false,
  ...modalProps
}: InvitePeopleModalProps) => {
  const [isEditing, setEditing] = useState(startsWithSettings);

  const can = (permission: bigint) => (BigInt(member.permissions) & permission) !== 0n;
  const isOwner = member.id === guild.owner_id;
  const canCreate = isOwner || can(PermissionFlagsBits.CreateInstantInvite) || can(PermissionFlagsBits.Administrator);
  const canManage = isOwner || can(PermissionFlagsBits.ManageGuild) || can(PermissionFlagsBits.Administrator);
  const canKick = isOwner || can(PermissionFlagsBits.KickMembers) || can(PermissionFlagsBits.Administrator);

  // The API types don't have MEMBER_VERIFICATION_MANUAL_APPROVAL.
  const features: string[] = guild.features;

  const hasApplications =
    features.includes('MEMBER_VERIFICATION_MANUAL_APPROVAL') &&
    features.includes(GuildFeature.MemberVerificationGateEnabled);

  const { code, settings, error, changeSettings } = useInviteLink({
    channelId: channel?.id,
    target,
    invite,
    canCreate,
    defaultsToForever: isHub(guild),
  });

  const vanityCode = !canCreate && !(channel && isVocal(channel.type)) ? guild.vanity_url_code : null;
  const linkCode = vanityCode ?? code;
  const url = getInviteUrl(linkCode ?? '', target);

  // Discord leaves out everything about the link when there can't be one.
  const linkSettings = canCreate && (code || error === undefined) ? settings : undefined;

  const { sentIds, send } = useSentInvites(url);
  const text = getInviteText({ guild, channel, target, isOwner });
  const hasSuggestions = suggestions.length > 0;

  if (isEditing) {
    return (
      <InviteSettingsPage
        {...modalProps}
        settings={settings}
        roles={assignableRoles}
        canBeTemporary={!hasApplications}
        onGenerate={changeSettings}
        onBack={() => setEditing(false)}
      />
    );
  }

  const viewInvites = () => {
    modalProps.onClose();
    onViewInvites?.();
  };

  const pageProps = { ...modalProps, guild, channel, title: text.title };

  const linkField = (
    <InviteLinkField
      label={hasSuggestions ? text.linkLabel : undefined}
      url={url}
      autoFocus={hasSuggestions}
      settings={linkSettings}
      canSkipApplication={canKick && hasApplications}
      error={error}
      onViewInvites={canManage ? viewInvites : undefined}
      onChange={changeSettings}
      onEdit={hasSuggestions ? () => setEditing(true) : undefined}
    />
  );

  return hasSuggestions ? (
    <InviteFriendsPage
      {...pageProps}
      suggestions={suggestions}
      canSend={Boolean(linkCode)}
      sentIds={sentIds}
      onSend={send}
      isPrivate={channel !== undefined && isPrivateChannel(channel)}
      linkField={linkField}
    />
  ) : (
    <ShareLinkPage
      {...pageProps}
      text={text.shareText}
      linkField={linkField}
      settings={linkSettings}
      onChange={changeSettings}
      onEdit={() => setEditing(true)}
    />
  );
};

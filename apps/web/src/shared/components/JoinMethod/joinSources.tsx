import { JoinSource, type MemberOrigin } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import {
  CompassIcon,
  GameControllerIcon,
  HubIcon,
  LinkIcon,
  RobotIcon,
  WebhookIcon,
  type IconProps,
} from 'discord-mana';
import type { ComponentType } from 'react';
import { ManualVerificationIcon } from './ManualVerificationIcon';

const ICONS: Record<number, ComponentType<IconProps>> = {
  [JoinSource.Bot]: RobotIcon,
  [JoinSource.Integration]: WebhookIcon,
  [JoinSource.Discovery]: CompassIcon,
  [JoinSource.Hub]: HubIcon,
  [JoinSource.Invite]: LinkIcon,
  [JoinSource.VanityUrl]: LinkIcon,
  [JoinSource.ManualVerification]: ManualVerificationIcon,
  [JoinSource.LinkedChannel]: GameControllerIcon,
};

const NAMES: Record<number, PlainMessage> = {
  [JoinSource.Bot]: t.MEMBER_SAFETY_JOIN_TYPE_BOT,
  [JoinSource.Integration]: t.MEMBER_SAFETY_JOIN_TYPE_INTEGRATION,
  [JoinSource.Discovery]: t.MEMBER_SAFETY_JOIN_TYPE_DISCOVERY,
  [JoinSource.Hub]: t.MEMBER_SAFETY_JOIN_TYPE_HUB,
  [JoinSource.Invite]: t.MEMBER_SAFETY_JOIN_TYPE_INVITE,
  [JoinSource.VanityUrl]: t.MEMBER_SAFETY_JOIN_TYPE_VANITY_URL,
  [JoinSource.ManualVerification]: t.MEMBER_SAFETY_JOIN_TYPE_MANUAL_VERIFICATION,
  [JoinSource.LinkedChannel]: t.MEMBER_SAFETY_JOIN_TYPE_SOCIAL_LAYER_INTEGRATION_LINKED_CHANNEL,
};

const INTEGRATIONS: Record<string, PlainMessage> = {
  twitch: t.MEMBER_SAFETY_JOIN_TYPE_INTEGRATION_TWITCH,
  youtube: t.MEMBER_SAFETY_JOIN_TYPE_INTEGRATION_YOUTUBE,
};

/** What a way to join is called in general. With `vanityCode` the one of the server's own link has it in it. */
export const getJoinSourceName = (source: number, vanityCode?: string | null) => {
  return source === JoinSource.VanityUrl && vanityCode
    ? intl.formatToPlainString(t.MEMBER_SAFETY_JOIN_TYPE_VANITY_URL_LABEL_NAME, { vanityUrl: vanityCode })
    : intl.string(NAMES[source] ?? t.MEMBER_SAFETY_JOIN_TYPE_UNKNOWN);
};

/** How someone joined, with the invite they used. */
export const getOriginName = ({
  join_source_type: source,
  source_invite_code: code,
  integration_type: integration,
}: MemberOrigin) => {
  if (source === JoinSource.Invite || source === JoinSource.VanityUrl) {
    return code ?? '';
  }

  if (source === JoinSource.ManualVerification && code) {
    return intl.formatToPlainString(t.MEMBER_SAFETY_JOIN_TYPE_MANUAL_VERIFICATION_CODE, { code });
  }

  return INTEGRATIONS[integration ?? ''] ? intl.string(INTEGRATIONS[integration!]) : getJoinSourceName(source ?? 0);
};

interface JoinSourceIconProps {
  source: number;
  size: number;
  className?: string;
}

export const JoinSourceIcon = ({ source, size, className }: JoinSourceIconProps) => {
  const Icon = ICONS[source];

  return Icon && <Icon size="custom" width={size} height={size} color="currentColor" className={className} />;
};
